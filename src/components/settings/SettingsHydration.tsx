"use client";

import { useSettingsStore } from "@/lib/settings/store";
import { useRehydrate } from "@/lib/persistence/use-rehydrate";

export function SettingsHydration() {
  useRehydrate(useSettingsStore.persist.rehydrate);
  return null;
}
