"use client";

import { useFilesStore } from "@/lib/files/store";
import { useRehydrate } from "@/lib/persistence/use-rehydrate";

export function FilesHydration() {
  useRehydrate(useFilesStore.persist.rehydrate);
  return null;
}
