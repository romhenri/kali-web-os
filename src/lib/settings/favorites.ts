import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createSsrSafeJSONStorage } from "@/lib/persistence/ssr-safe-storage";
import type { AppId } from "@/lib/window-manager/types";

export const FAVORITES_STORAGE_KEY = "kalei:favorites";

export interface FavoritesState {
  favoriteIds: AppId[];
  toggleFavorite: (id: AppId) => void;
  isFavorite: (id: AppId) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteIds: [],
      toggleFavorite: (id) =>
        set((state) => ({
          favoriteIds: state.favoriteIds.includes(id)
            ? state.favoriteIds.filter((favoriteId) => favoriteId !== id)
            : [...state.favoriteIds, id],
        })),
      isFavorite: (id) => get().favoriteIds.includes(id),
    }),
    {
      name: FAVORITES_STORAGE_KEY,
      storage: createSsrSafeJSONStorage<Pick<FavoritesState, "favoriteIds">>(),
      partialize: (state) => ({ favoriteIds: state.favoriteIds }),
      // See the window-manager store for why this is skipped and rehydrated
      // manually (FavoritesHydration) instead of automatically.
      skipHydration: true,
    },
  ),
);
