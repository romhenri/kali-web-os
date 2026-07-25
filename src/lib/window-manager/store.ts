import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createSsrSafeJSONStorage } from "@/lib/persistence/ssr-safe-storage";
import { getOpenAppIdsByZIndex } from "./focus-cycle";
import { computeSnapRect, type SnapZone } from "./snap-zones";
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

/**
 * Raise `appId` to the top and compact every open window's z-index into a
 * dense 1..N range (ordered by current z-index, focused window last/highest).
 * Unlike a plain `highest + 1`, this keeps z-indexes bounded by the number of
 * apps instead of growing on every focus — so a heavily-focused window can
 * never climb into the taskbar's stacking layer and cover the Application
 * Launcher. Closed windows stay at 0. `patch` is applied to `appId` alongside
 * its new z-index. Relative stacking order is preserved.
 */
function raiseToTop(
  windows: WindowsRecord,
  appId: AppId,
  patch: Partial<WindowState> = {},
): WindowsRecord {
  const others = ALL_APP_IDS.filter((id) => id !== appId && windows[id].isOpen).sort(
    (a, b) => windows[a].zIndex - windows[b].zIndex,
  );
  const ordered = [...others, appId];

  return ordered.reduce(
    (acc, id, index) =>
      withPatch(acc, id, { ...(id === appId ? patch : {}), zIndex: index + 1 }),
    windows,
  );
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
  snapWindow: (appId: AppId, zone: SnapZone) => void;
}

const ssrSafeStorage = createSsrSafeJSONStorage<Pick<WindowManagerState, "windows" | "focusedAppId">>();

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

        const updated = raiseToTop(windows, appId, {
          isOpen: true,
          isMinimized: false,
          isMaximized: false,
          position: cascadePosition(windows),
          size: { ...DEFAULT_SIZE },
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

        const updated = raiseToTop(windows, appId, { isMinimized: false });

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
          windows: raiseToTop(windows, appId, { isMaximized: true }),
          focusedAppId: appId,
        });
      },

      restoreWindow: (appId) => {
        const { windows } = get();
        const existing = windows[appId];
        if (!existing.isOpen || !existing.isMaximized) return;

        set({
          windows: raiseToTop(windows, appId, { isMaximized: false }),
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

      snapWindow: (appId, zone) => {
        const { windows } = get();
        if (!windows[appId].isOpen) return;

        const rect = computeSnapRect(zone, window.innerWidth, window.innerHeight);
        const updated = raiseToTop(windows, appId, {
          isMaximized: false,
          isMinimized: false,
          position: rect.position,
          size: rect.size,
        });

        set({ windows: updated, focusedAppId: appId });
      },
    }),
    {
      name: WINDOW_MANAGER_STORAGE_KEY,
      storage: ssrSafeStorage,
      partialize: (state) => ({ windows: state.windows, focusedAppId: state.focusedAppId }),
      // The default persist merge replaces `windows` wholesale, so a snapshot
      // saved before an app existed (e.g. Leafpad) would leave that app's key
      // missing entirely and crash `Window` on `windowState.isOpen`. Merge
      // per-app instead so newly-added apps fall back to a closed window.
      merge: (persistedState, currentState) => {
        const persisted = persistedState as
          | Partial<Pick<WindowManagerState, "windows" | "focusedAppId">>
          | undefined;
        return {
          ...currentState,
          ...persisted,
          windows: { ...currentState.windows, ...persisted?.windows },
        };
      },
      // Rehydration is triggered manually (see WindowManagerHydration) so the
      // server-rendered markup and the client's first paint always agree —
      // letting zustand/persist auto-hydrate here would apply localStorage
      // state before React finishes reconciling, causing a hydration mismatch.
      skipHydration: true,
    },
  ),
);
