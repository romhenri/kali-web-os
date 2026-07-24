"use client";

import { useFavoritesStore } from "@/lib/settings/favorites";
import { useRehydrate } from "@/lib/persistence/use-rehydrate";

export function FavoritesHydration() {
  useRehydrate(useFavoritesStore.persist.rehydrate);
  return null;
}
