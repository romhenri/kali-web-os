"use client";

import { useEffect, useRef } from "react";
import { cycleFocusedAppId } from "@/lib/window-manager/focus-cycle";
import { type SnapZone } from "@/lib/window-manager/snap-zones";
import { useWindowManagerStore } from "@/lib/window-manager/store";

const ARROW_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/**
 * Ctrl+Alt+Arrow snaps the focused window to a half of the screen; holding
 * the modifiers and pressing a second, perpendicular arrow (e.g. Up then
 * Right, without releasing either) narrows that half down to its quarter —
 * mirrors how Windows' own Win+Arrow snap chords work.
 */
function resolveSnapZone(heldArrows: Set<string>): SnapZone | null {
  const up = heldArrows.has("ArrowUp");
  const down = heldArrows.has("ArrowDown");
  const left = heldArrows.has("ArrowLeft");
  const right = heldArrows.has("ArrowRight");

  if (up && left) return "top-left";
  if (up && right) return "top-right";
  if (down && left) return "bottom-left";
  if (down && right) return "bottom-right";
  if (up) return "top";
  if (down) return "bottom";
  if (left) return "left";
  if (right) return "right";
  return null;
}

export function WindowManagerKeyboard() {
  // Tracks which arrow keys are physically held right now, so a second
  // arrow pressed while Ctrl+Alt is still down narrows a half-snap into the
  // matching quadrant instead of overriding it.
  const heldArrowsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;

      const { focusedAppId, windows, closeWindow, focusWindow, snapWindow } =
        useWindowManagerStore.getState();

      if (event.key === "Escape" && focusedAppId) {
        closeWindow(focusedAppId);
        return;
      }

      if (event.key === "Tab" && event.ctrlKey) {
        event.preventDefault();
        const next = cycleFocusedAppId(windows, focusedAppId, event.shiftKey ? -1 : 1);
        if (next) focusWindow(next);
        return;
      }

      if (ARROW_KEYS.has(event.key) && event.ctrlKey && event.altKey) {
        event.preventDefault();
        heldArrowsRef.current.add(event.key);
        if (focusedAppId) {
          const zone = resolveSnapZone(heldArrowsRef.current);
          if (zone) snapWindow(focusedAppId, zone);
        }
      }
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (ARROW_KEYS.has(event.key)) heldArrowsRef.current.delete(event.key);
    }

    function handleBlur() {
      heldArrowsRef.current.clear();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  return null;
}
