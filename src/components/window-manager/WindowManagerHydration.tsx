"use client";

import { useEffect } from "react";
import { useWindowManagerStore } from "@/lib/window-manager/store";

/**
 * Triggers the window-manager store's localStorage rehydration once mounted
 * on the client. The store's persist middleware has `skipHydration: true`
 * precisely so this runs after React's first client render, not before it —
 * see the comment on that option in store.ts for why.
 */
export function WindowManagerHydration() {
  useEffect(() => {
    useWindowManagerStore.persist.rehydrate();
  }, []);

  return null;
}
