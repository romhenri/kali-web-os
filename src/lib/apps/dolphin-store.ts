import { create } from "zustand";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import type { DolphinFolder } from "./dolphin-files";

interface DolphinState {
  currentFolder: DolphinFolder;
  openFolder: (folder: DolphinFolder) => void;
}

export const useDolphinStore = create<DolphinState>((set) => ({
  currentFolder: "root",
  openFolder: (folder) => set({ currentFolder: folder }),
}));

/**
 * The one entry point other apps (the Desktop's icon grid) use to open
 * Dolphin at a specific folder — mirrors `openKateWithFile`'s role for Kate,
 * so opening Dolphin from a shortcut never needs to duplicate its
 * navigation logic.
 */
export function openDolphinAt(folder: DolphinFolder) {
  useDolphinStore.getState().openFolder(folder);
  useWindowManagerStore.getState().openWindow("dolphin");
}
