import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getOpenAppIdsByZIndex } from "./focus-cycle";
import { ALL_APP_IDS, type AppId, type Position, type Size, type WindowState, type WindowsRecord } from "./types";

export const WINDOW_MANAGER_STORAGE_KEY = "kalei:window-manager";

const DEFAULT_SIZE: Size = { width: 640, height: 420 };
const BASE_POSITION: Position = { x: 96, y: 72 };
const CASCADE_STEP = 28;
const CASCADE_WRAP = 8;

function createClosedWindow(): WindowState {
  return {
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    position: { ...BASE_POSITION },
    size: { ...DEFAULT_SIZE },
    zIndex: 0,
  };
}

function createInitialWindows(): WindowsRecord {
  return Object.fromEntries(ALL_APP_IDS.map((appId) => [appId, createClosedWindow()])) as WindowsRecord;
}

function nextZIndex(windows: WindowsRecord): number {
  const highest = Math.max(0, ...Object.values(windows).map((w) => w.zIndex));
  return highest + 1;
}

function cascadePosition(windows: WindowsRecord): Position {
  const openCount = Object.values(windows).filter((w) => w.isOpen).length;
  const step = openCount % CASCADE_WRAP;
  return {
    x: BASE_POSITION.x + step * CASCADE_STEP,
    y: BASE_POSITION.y + step * CASCADE_STEP,
  };
}

/** The open, non-minimized window that should gain focus after `excludeAppId` stops being focusable. */
function pickFallbackFocus(windows: WindowsRecord, excludeAppId: AppId): AppId | null {
  const candidates = getOpenAppIdsByZIndex(windows).filter((appId) => appId !== excludeAppId);
  return candidates.length > 0 ? candidates[candidates.length - 1] : null;
}

function withPatch(windows: WindowsRecord, appId: AppId, patch: Partial<WindowState>): WindowsRecord {
  return { ...windows, [appId]: { ...windows[appId], ...patch } };
}

/** Focus stays put unless the window losing this state was the focused one, in which case it falls back. */
function focusAfterLosingState(
  windows: WindowsRecord,
  focusedAppId: AppId | null,
  appId: AppId,
): AppId | null {
  return focusedAppId === appId ? pickFallbackFocus(windows, appId) : focusedAppId;
}

export interface WindowManagerState {
  windows: WindowsRecord;
  focusedAppId: AppId | null;
  openWindow: (appId: AppId) => void;
  closeWindow: (appId: AppId) => void;
  focusWindow: (appId: AppId) => void;
  minimizeWindow: (appId: AppId) => void;
  maximizeWindow: (appId: AppId) => void;
  restoreWindow: (appId: AppId) => void;
  moveWindow: (appId: AppId, position: Position) => void;
  resizeWindow: (appId: AppId, size: Size) => void;
}

const ssrSafeStorage = createJSONStorage<Pick<WindowManagerState, "windows" | "focusedAppId">>(
  () => ({
    getItem: (name) => (typeof window === "undefined" ? null : window.localStorage.getItem(name)),
    setItem: (name, value) => {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(name, value);
    },
    removeItem: (name) => {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(name);
    },
  }),
);

export const useWindowManagerStore = create<WindowManagerState>()(
  persist(
    (set, get) => ({
      windows: createInitialWindows(),
      focusedAppId: null,

      openWindow: (appId) => {
        const { windows } = get();
        if (windows[appId].isOpen) {
          get().focusWindow(appId);
          return;
        }

        const updated = withPatch(windows, appId, {
          isOpen: true,
          isMinimized: false,
          isMaximized: false,
          position: cascadePosition(windows),
          size: { ...DEFAULT_SIZE },
          zIndex: nextZIndex(windows),
        });

        set({ windows: updated, focusedAppId: appId });
      },

      closeWindow: (appId) => {
        const { windows, focusedAppId } = get();
        const updated = withPatch(windows, appId, {
          isOpen: false,
          isMinimized: false,
          isMaximized: false,
        });

        set({ windows: updated, focusedAppId: focusAfterLosingState(updated, focusedAppId, appId) });
      },

      focusWindow: (appId) => {
        const { windows } = get();
        if (!windows[appId].isOpen) return;

        const updated = withPatch(windows, appId, {
          isMinimized: false,
          zIndex: nextZIndex(windows),
        });

        set({ windows: updated, focusedAppId: appId });
      },

      minimizeWindow: (appId) => {
        const { windows, focusedAppId } = get();
        if (!windows[appId].isOpen) return;

        const updated = withPatch(windows, appId, { isMinimized: true });

        set({ windows: updated, focusedAppId: focusAfterLosingState(updated, focusedAppId, appId) });
      },

      maximizeWindow: (appId) => {
        const { windows } = get();
        const existing = windows[appId];
        if (!existing.isOpen || existing.isMaximized) return;

        set({
          windows: withPatch(windows, appId, { isMaximized: true, zIndex: nextZIndex(windows) }),
          focusedAppId: appId,
        });
      },

      restoreWindow: (appId) => {
        const { windows } = get();
        const existing = windows[appId];
        if (!existing.isOpen || !existing.isMaximized) return;

        set({
          windows: withPatch(windows, appId, { isMaximized: false, zIndex: nextZIndex(windows) }),
          focusedAppId: appId,
        });
      },

      moveWindow: (appId, position) => {
        const { windows } = get();
        const existing = windows[appId];
        if (!existing.isOpen || existing.isMaximized) return;

        set({ windows: withPatch(windows, appId, { position }) });
      },

      resizeWindow: (appId, size) => {
        const { windows } = get();
        const existing = windows[appId];
        if (!existing.isOpen || existing.isMaximized) return;

        set({ windows: withPatch(windows, appId, { size }) });
      },
    }),
    {
      name: WINDOW_MANAGER_STORAGE_KEY,
      storage: ssrSafeStorage,
      partialize: (state) => ({ windows: state.windows, focusedAppId: state.focusedAppId }),
      // Rehydration is triggered manually (see WindowManagerHydration) so the
      // server-rendered markup and the client's first paint always agree —
      // letting zustand/persist auto-hydrate here would apply localStorage
      // state before React finishes reconciling, causing a hydration mismatch.
      skipHydration: true,
    },
  ),
);
