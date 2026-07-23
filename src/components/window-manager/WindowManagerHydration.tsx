"use client";

import { useWindowManagerStore } from "@/lib/window-manager/store";
import { useRehydrate } from "@/lib/persistence/use-rehydrate";

export function WindowManagerHydration() {
  useRehydrate(useWindowManagerStore.persist.rehydrate);
  return null;
}
