import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createSsrSafeJSONStorage } from "@/lib/persistence/ssr-safe-storage";
import { isFsItemGone, type FsItemId, type FsState } from "./items";

export const FILES_STORAGE_KEY = "kalei:files";

export interface FilesState extends FsState {
  moveToTrash: (ids: FsItemId[]) => void;
  restore: (ids: FsItemId[]) => void;
  destroy: (ids: FsItemId[]) => void;
  emptyTrash: () => void;
  resetFiles: () => void;
}

export const useFilesStore = create<FilesState>()(
  persist(
    (set, get) => ({
      trashedIds: [],
      destroyedIds: [],

      moveToTrash: (ids) => {
        const state = get();
        const incoming = ids.filter((id) => !isFsItemGone(id, state));
        if (incoming.length === 0) return;

        // The Trash folder can't contain itself: trashing it destroys it and
        // everything in it, and with no Trash left every later deletion is
        // permanent too — like `rm` on a system with no trash daemon.
        const trashDestroyed = state.destroyedIds.includes("folder:trash");
        if (incoming.includes("folder:trash") || trashDestroyed) {
          set({
            trashedIds: [],
            destroyedIds: [...state.destroyedIds, ...state.trashedIds, ...incoming],
          });
          return;
        }

        set({ trashedIds: [...state.trashedIds, ...incoming] });
      },

      restore: (ids) =>
        set((state) => ({ trashedIds: state.trashedIds.filter((id) => !ids.includes(id)) })),

      destroy: (ids) =>
        set((state) => ({
          trashedIds: state.trashedIds.filter((id) => !ids.includes(id)),
          destroyedIds: [...state.destroyedIds, ...ids],
        })),

      emptyTrash: () =>
        set((state) => ({
          trashedIds: [],
          destroyedIds: [...state.destroyedIds, ...state.trashedIds],
        })),

      resetFiles: () => set({ trashedIds: [], destroyedIds: [] }),
    }),
    {
      name: FILES_STORAGE_KEY,
      storage: createSsrSafeJSONStorage<Pick<FilesState, "trashedIds" | "destroyedIds">>(),
      partialize: (state) => ({ trashedIds: state.trashedIds, destroyedIds: state.destroyedIds }),
      // See the window-manager store for why this is skipped and rehydrated
      // manually (FilesHydration) instead of automatically.
      skipHydration: true,
    },
  ),
);
