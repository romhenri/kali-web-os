import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DolphinFolder } from "@/lib/apps/dolphin-files";
import { createSsrSafeJSONStorage } from "@/lib/persistence/ssr-safe-storage";
import { isFsItemGone, type FsItemId, type FsState } from "./items";
import { baselineFolder, canMoveInto } from "./move";

export const FILES_STORAGE_KEY = "kalei:files";

export interface FilesState extends FsState {
  moveToTrash: (ids: FsItemId[]) => void;
  restore: (ids: FsItemId[]) => void;
  destroy: (ids: FsItemId[]) => void;
  move: (ids: FsItemId[], dest: DolphinFolder) => void;
  emptyTrash: () => void;
  resetFiles: () => void;
}

export const useFilesStore = create<FilesState>()(
  persist(
    (set, get) => ({
      trashedIds: [],
      destroyedIds: [],
      movedIds: {},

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

      // Relocate items into `dest`. Every gesture (menu / cut-paste / drag)
      // funnels through here, so the guard lives here once: gone items and
      // guard-rejected destinations (Trash, cycles, locked folders) are
      // skipped. A move that lands an item back at its baseline folder drops
      // the override entirely — the overlay only ever holds real deviations.
      move: (ids, dest) => {
        const state = get();
        const movedIds = { ...state.movedIds };
        let changed = false;
        for (const id of ids) {
          if (isFsItemGone(id, state) || !canMoveInto(id, dest, state)) continue;
          if (baselineFolder(id) === dest) {
            if (id in movedIds) {
              delete movedIds[id];
              changed = true;
            }
          } else if (movedIds[id] !== dest) {
            movedIds[id] = dest;
            changed = true;
          }
        }
        if (changed) set({ movedIds });
      },

      emptyTrash: () =>
        set((state) => ({
          trashedIds: [],
          destroyedIds: [...state.destroyedIds, ...state.trashedIds],
        })),

      resetFiles: () => set({ trashedIds: [], destroyedIds: [], movedIds: {} }),
    }),
    {
      name: FILES_STORAGE_KEY,
      storage: createSsrSafeJSONStorage<Pick<FilesState, "trashedIds" | "destroyedIds" | "movedIds">>(),
      partialize: (state) => ({
        trashedIds: state.trashedIds,
        destroyedIds: state.destroyedIds,
        movedIds: state.movedIds,
      }),
      // See the window-manager store for why this is skipped and rehydrated
      // manually (FilesHydration) instead of automatically.
      skipHydration: true,
    },
  ),
);
