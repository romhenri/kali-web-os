"use client";

import { useEffect } from "react";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import { cycleFocusedAppId } from "@/lib/window-manager/focus-cycle";

export function WindowManagerKeyboard() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const { focusedAppId, windows, closeWindow, focusWindow } =
        useWindowManagerStore.getState();

      if (event.key === "Escape" && focusedAppId) {
        closeWindow(focusedAppId);
        return;
      }

      if (event.key === "Tab" && event.ctrlKey) {
        event.preventDefault();
        const next = cycleFocusedAppId(windows, focusedAppId, event.shiftKey ? -1 : 1);
        if (next) focusWindow(next);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return null;
}
