import { describe, expect, it } from "vitest";
import { cycleFocusedAppId } from "./focus-cycle";
import { ALL_APP_IDS, type WindowsRecord } from "./types";

function makeWindows(overrides: Partial<WindowsRecord>): WindowsRecord {
  const base = Object.fromEntries(
    ALL_APP_IDS.map((appId) => [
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
  ) as WindowsRecord;

  return { ...base, ...overrides };
}

describe("cycleFocusedAppId", () => {
  it("returns null when no windows are open", () => {
    expect(cycleFocusedAppId(makeWindows({}), null, 1)).toBeNull();
  });

  it("cycles forward in zIndex order, wrapping around", () => {
    const windows = makeWindows({
      terminal: { isOpen: true, isMinimized: false, isMaximized: false, position: { x: 0, y: 0 }, size: { width: 1, height: 1 }, zIndex: 1 },
      placeholder: { isOpen: true, isMinimized: false, isMaximized: false, position: { x: 0, y: 0 }, size: { width: 1, height: 1 }, zIndex: 2 },
    });

    expect(cycleFocusedAppId(windows, "terminal", 1)).toBe("placeholder");
    expect(cycleFocusedAppId(windows, "placeholder", 1)).toBe("terminal");
  });

  it("skips minimized windows", () => {
    const windows = makeWindows({
      terminal: { isOpen: true, isMinimized: true, isMaximized: false, position: { x: 0, y: 0 }, size: { width: 1, height: 1 }, zIndex: 1 },
      placeholder: { isOpen: true, isMinimized: false, isMaximized: false, position: { x: 0, y: 0 }, size: { width: 1, height: 1 }, zIndex: 2 },
    });

    expect(cycleFocusedAppId(windows, "placeholder", 1)).toBe("placeholder");
  });
});
