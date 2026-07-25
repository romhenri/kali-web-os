import { create } from "zustand";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import { kateFolderOf, type KateFolder } from "./kate-file";

export type KateFileRef =
  | { kind: "about" }
  | { kind: "resume" }
  | { kind: "project"; slug: string }
  | { kind: "experience"; slug: string }
  // A plain text file resolved through the same lookup Terminal's `cat`
  // uses (see text-files.ts) — e.g. kali.txt/romhenri.txt, which have no
  // CMS content of their own.
  | { kind: "text-file"; filename: string };

/**
 * Kate is scoped to one open folder, the way an IDE is: `currentFolder` null
 * means no folder has been chosen yet and the window shows its folder picker,
 * which is where a plain launch (Launcher/taskbar) starts. `currentFile` is
 * null while a folder is open but no document within it has been selected.
 */
interface KateState {
  currentFolder: KateFolder | null;
  currentFile: KateFileRef | null;
  openFolder: (folder: KateFolder) => void;
  closeFolder: () => void;
  openFile: (file: KateFileRef) => void;
}

export const useKateStore = create<KateState>((set) => ({
  currentFolder: null,
  currentFile: null,
  openFolder: (folder) => set({ currentFolder: folder, currentFile: null }),
  closeFolder: () => set({ currentFolder: null, currentFile: null }),
  // Opening a document also opens the folder that holds it, so arriving from
  // Dolphin or a desktop shortcut lands in a window scoped to that file's
  // folder rather than one still asking which folder to open.
  openFile: (file) => set({ currentFolder: kateFolderOf(file), currentFile: file }),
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
