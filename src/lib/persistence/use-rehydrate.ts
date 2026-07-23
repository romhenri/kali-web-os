"use client";

import { useEffect } from "react";

/**
 * Triggers a zustand `persist` store's manual rehydration once mounted on
 * the client. Every persisted store in this project sets `skipHydration:
 * true` and calls this from a small hydration component instead of letting
 * `persist` auto-hydrate — auto-hydrating would apply localStorage state
 * before React finishes its first client render, causing an SSR/client
 * hydration mismatch.
 */
export function useRehydrate(rehydrate: () => unknown) {
  useEffect(() => {
    rehydrate();
  }, [rehydrate]);
}
