import { beforeEach, describe, expect, it } from "vitest";
import { computeSnapRect } from "./snap-zones";
import { useWindowManagerStore, WINDOW_MANAGER_STORAGE_KEY } from "./store";
import { ALL_APP_IDS } from "./types";

function getState() {
  return useWindowManagerStore.getState();
}

beforeEach(() => {
  window.localStorage.clear();
  useWindowManagerStore.persist.clearStorage();
  useWindowManagerStore.setState(
    {
      windows: getState().windows,
      focusedAppId: null,
    },
    false,
  );
  // Reset every window entry to a clean closed state between tests.
  const resetWindows = Object.fromEntries(
    Object.keys(getState().windows).map((appId) => [
      appId,
      {
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        position: { x: 0, y: 0 },
        size: { width: 0, height: 0 },
        zIndex: 0,
      },
    ]),
  );
  useWindowManagerStore.setState({ windows: resetWindows as never, focusedAppId: null });
});

describe("openWindow", () => {
  it("creates a window with default geometry and focuses it", () => {
    getState().openWindow("placeholder");

    const window = getState().windows.placeholder;
    expect(window.isOpen).toBe(true);
    expect(window.isMinimized).toBe(false);
    expect(window.isMaximized).toBe(false);
    expect(window.size.width).toBeGreaterThan(0);
    expect(window.size.height).toBeGreaterThan(0);
    expect(getState().focusedAppId).toBe("placeholder");
  });

  it("focuses the existing window instead of duplicating it when already open", () => {
    getState().openWindow("placeholder");
    const firstPosition = getState().windows.placeholder.position;

    getState().openWindow("terminal");
    getState().openWindow("placeholder");

    expect(getState().windows.placeholder.position).toEqual(firstPosition);
    expect(getState().focusedAppId).toBe("placeholder");
    expect(getState().windows.placeholder.zIndex).toBeGreaterThan(
      getState().windows.terminal.zIndex,
    );
  });

  it("keeps z-indexes compacted so they never climb into the taskbar layer", () => {
    getState().openWindow("terminal");
    getState().openWindow("placeholder");

    // Hammer focus back and forth the way a heavy session would; z-indexes
    // must stay bounded by the window count rather than growing each time, or
    // a window could eventually render above the taskbar's launcher.
    for (let i = 0; i < 50; i += 1) {
      getState().focusWindow("terminal");
      getState().focusWindow("placeholder");
    }

    const zIndexes = Object.values(getState().windows).map((w) => w.zIndex);
    expect(Math.max(...zIndexes)).toBeLessThanOrEqual(ALL_APP_IDS.length);
    // Relative stacking order is still preserved.
    expect(getState().windows.placeholder.zIndex).toBeGreaterThan(
      getState().windows.terminal.zIndex,
    );
  });

  it("un-minimizes a window when reopened", () => {
    getState().openWindow("placeholder");
    getState().minimizeWindow("placeholder");
    expect(getState().windows.placeholder.isMinimized).toBe(true);

    getState().openWindow("placeholder");

    expect(getState().windows.placeholder.isMinimized).toBe(false);
    expect(getState().focusedAppId).toBe("placeholder");
  });
});

describe("closeWindow", () => {
  it("marks the window closed", () => {
    getState().openWindow("placeholder");
    getState().closeWindow("placeholder");

    expect(getState().windows.placeholder.isOpen).toBe(false);
  });

  it("falls back focus to the next most-recently-focused open window", () => {
    getState().openWindow("terminal");
    getState().openWindow("placeholder");

    getState().closeWindow("placeholder");

    expect(getState().focusedAppId).toBe("terminal");
  });

  it("falls back to no focus when no other window is open", () => {
    getState().openWindow("placeholder");
    getState().closeWindow("placeholder");

    expect(getState().focusedAppId).toBeNull();
  });

  it("does not change focus when a non-focused window is closed", () => {
    getState().openWindow("terminal");
    getState().openWindow("placeholder");

    getState().closeWindow("terminal");

    expect(getState().focusedAppId).toBe("placeholder");
  });
});

describe("minimizeWindow", () => {
  it("hides the window without discarding its position or size", () => {
    getState().openWindow("placeholder");
    getState().moveWindow("placeholder", { x: 200, y: 150 });
    getState().resizeWindow("placeholder", { width: 500, height: 300 });

    getState().minimizeWindow("placeholder");

    const window = getState().windows.placeholder;
    expect(window.isMinimized).toBe(true);
    expect(window.position).toEqual({ x: 200, y: 150 });
    expect(window.size).toEqual({ width: 500, height: 300 });
  });

  it("falls back focus when the minimized window was focused", () => {
    getState().openWindow("terminal");
    getState().openWindow("placeholder");

    getState().minimizeWindow("placeholder");

    expect(getState().focusedAppId).toBe("terminal");
  });
});

describe("maximizeWindow / restoreWindow", () => {
  it("maximizes without losing the pre-maximize geometry, and restore returns to it exactly", () => {
    getState().openWindow("placeholder");
    getState().moveWindow("placeholder", { x: 80, y: 40 });
    getState().resizeWindow("placeholder", { width: 640, height: 420 });

    getState().maximizeWindow("placeholder");
    expect(getState().windows.placeholder.isMaximized).toBe(true);
    expect(getState().windows.placeholder.position).toEqual({ x: 80, y: 40 });
    expect(getState().windows.placeholder.size).toEqual({ width: 640, height: 420 });

    getState().restoreWindow("placeholder");
    expect(getState().windows.placeholder.isMaximized).toBe(false);
    expect(getState().windows.placeholder.position).toEqual({ x: 80, y: 40 });
    expect(getState().windows.placeholder.size).toEqual({ width: 640, height: 420 });
  });
});

describe("moveWindow / resizeWindow", () => {
  it("only updates the target window, leaving other open windows untouched", () => {
    getState().openWindow("terminal");
    getState().openWindow("placeholder");
    const terminalBefore = getState().windows.terminal;

    getState().moveWindow("placeholder", { x: 10, y: 20 });
    getState().resizeWindow("placeholder", { width: 300, height: 200 });

    expect(getState().windows.terminal).toEqual(terminalBefore);
  });

  it("does not move or resize a maximized window", () => {
    getState().openWindow("placeholder");
    getState().moveWindow("placeholder", { x: 80, y: 40 });
    getState().resizeWindow("placeholder", { width: 640, height: 420 });
    getState().maximizeWindow("placeholder");

    getState().moveWindow("placeholder", { x: 999, y: 999 });
    getState().resizeWindow("placeholder", { width: 999, height: 999 });

    expect(getState().windows.placeholder.position).toEqual({ x: 80, y: 40 });
    expect(getState().windows.placeholder.size).toEqual({ width: 640, height: 420 });
  });
});

describe("snapWindow", () => {
  it("moves and resizes an open window to the zone's rect, clearing maximize/minimize", () => {
    getState().openWindow("terminal");
    getState().openWindow("placeholder");
    getState().minimizeWindow("placeholder");
    getState().openWindow("placeholder"); // un-minimize so it can be snapped like any visible window
    getState().maximizeWindow("placeholder");

    getState().snapWindow("placeholder", "top-right");

    const expectedRect = computeSnapRect("top-right", window.innerWidth, window.innerHeight);
    const placeholder = getState().windows.placeholder;
    expect(placeholder.isMaximized).toBe(false);
    expect(placeholder.isMinimized).toBe(false);
    expect(placeholder.position).toEqual(expectedRect.position);
    expect(placeholder.size).toEqual(expectedRect.size);
    expect(getState().focusedAppId).toBe("placeholder");
    expect(placeholder.zIndex).toBeGreaterThan(getState().windows.terminal.zIndex);
  });

  it("does nothing for a window that isn't open", () => {
    const before = getState().windows.placeholder;

    getState().snapWindow("placeholder", "left");

    expect(getState().windows.placeholder).toEqual(before);
  });
});

describe("focusWindow", () => {
  it("brings the window above all others without changing any geometry", () => {
    getState().openWindow("placeholder");
    getState().openWindow("terminal");
    const placeholderBefore = getState().windows.placeholder;

    getState().focusWindow("placeholder");

    expect(getState().focusedAppId).toBe("placeholder");
    expect(getState().windows.placeholder.zIndex).toBeGreaterThan(
      getState().windows.terminal.zIndex,
    );
    expect(getState().windows.placeholder.position).toEqual(placeholderBefore.position);
    expect(getState().windows.placeholder.size).toEqual(placeholderBefore.size);
  });

  it("un-minimizes the window it focuses", () => {
    getState().openWindow("placeholder");
    getState().minimizeWindow("placeholder");

    getState().focusWindow("placeholder");

    expect(getState().windows.placeholder.isMinimized).toBe(false);
    expect(getState().focusedAppId).toBe("placeholder");
  });
});

describe("persistence", () => {
  it("rehydrates the same windows and focus state after a simulated reload", async () => {
    getState().openWindow("terminal");
    getState().openWindow("placeholder");
    getState().moveWindow("placeholder", { x: 33, y: 44 });

    const persistedRaw = window.localStorage.getItem(WINDOW_MANAGER_STORAGE_KEY);
    expect(persistedRaw).toBeTruthy();

    // Simulate a fresh module load: in-memory state resets, but localStorage still
    // holds what the previous "session" persisted (wiping in-memory state via setState
    // would itself re-persist the wipe, so restore the captured snapshot afterwards).
    useWindowManagerStore.setState({ windows: {} as never, focusedAppId: null });
    window.localStorage.setItem(WINDOW_MANAGER_STORAGE_KEY, persistedRaw as string);
    await useWindowManagerStore.persist.rehydrate();

    expect(getState().windows.placeholder.isOpen).toBe(true);
    expect(getState().windows.placeholder.position).toEqual({ x: 33, y: 44 });
    expect(getState().windows.terminal.isOpen).toBe(true);
    expect(getState().focusedAppId).toBe("placeholder");
  });

  it("fills in a default closed window for an app id missing from an older persisted snapshot", async () => {
    getState().openWindow("terminal");

    const persistedRaw = window.localStorage.getItem(WINDOW_MANAGER_STORAGE_KEY);
    const persisted = JSON.parse(persistedRaw as string);
    delete persisted.state.windows.leafpad;
    window.localStorage.setItem(WINDOW_MANAGER_STORAGE_KEY, JSON.stringify(persisted));

    await useWindowManagerStore.persist.rehydrate();

    expect(getState().windows.leafpad).toBeDefined();
    expect(getState().windows.leafpad.isOpen).toBe(false);
    expect(getState().windows.terminal.isOpen).toBe(true);
  });
});
