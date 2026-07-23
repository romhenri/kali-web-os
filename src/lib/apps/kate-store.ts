import { create } from "zustand";
import { useWindowManagerStore } from "@/lib/window-manager/store";

export type KateFileRef =
  | { kind: "about" }
  | { kind: "resume" }
  | { kind: "project"; slug: string }
  | { kind: "experience"; slug: string };

interface KateState {
  currentFile: KateFileRef;
  openFile: (file: KateFileRef) => void;
}

export const useKateStore = create<KateState>((set) => ({
  currentFile: { kind: "about" },
  openFile: (file) => set({ currentFile: file }),
}));

/**
 * The one entry point other apps (Dolphin, the Launcher) should use to open
 * Kate on a specific file — it both selects the file and opens/focuses the
 * window, so callers never need to duplicate Kate's rendering logic.
 */
export function openKateWithFile(file: KateFileRef) {
  useKateStore.getState().openFile(file);
  useWindowManagerStore.getState().openWindow("kate");
}
