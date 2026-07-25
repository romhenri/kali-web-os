import { create } from "zustand";
import { useWindowManagerStore } from "@/lib/window-manager/store";

export type LeafpadFileRef =
  | { kind: "about" }
  | { kind: "resume" }
  | { kind: "project"; slug: string }
  | { kind: "experience"; slug: string }
  // A plain text file resolved through the same lookup Terminal's `cat`
  // uses (see text-files.ts) — e.g. kali.txt/romhenri.txt, which have no
  // CMS content of their own.
  | { kind: "text-file"; filename: string };

interface LeafpadState {
  currentFile: LeafpadFileRef;
  openFile: (file: LeafpadFileRef) => void;
}

export const useLeafpadStore = create<LeafpadState>((set) => ({
  currentFile: { kind: "about" },
  openFile: (file) => set({ currentFile: file }),
}));

/**
 * The one entry point other apps should use to open Leafpad on a specific
 * file — it both selects the file and opens/focuses the window, so callers
 * never need to duplicate Leafpad's rendering logic.
 */
export function openLeafpadWithFile(file: LeafpadFileRef) {
  useLeafpadStore.getState().openFile(file);
  useWindowManagerStore.getState().openWindow("leafpad");
}
