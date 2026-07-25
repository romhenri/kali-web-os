import type { DolphinFileRef } from "./dolphin-files";

export interface HomeFileItem {
  kind: "file";
  name: string;
  fileRef: DolphinFileRef;
}

export interface HomeKonsoleItem {
  kind: "konsole";
  name: string;
  command: string;
}

export type HomeItem = HomeFileItem | HomeKonsoleItem;

/**
 * Everything that lives directly in Home (the root of the simulated
 * filesystem) — the one list both the homescreen (DesktopIconGrid) and
 * Dolphin's Home folder view render, so the homescreen really is just a
 * view of Home, not a second, separately maintained list that could show
 * something Dolphin doesn't (or vice versa). kali.konsole is a one-off
 * hand-made Konsole launcher, not a generalizable "create a shortcut"
 * feature — everything else here is a real text file.
 */
export function listHomeItems(): HomeItem[] {
  return [
    { kind: "file", name: "kali.txt", fileRef: { kind: "text-file", filename: "kali.txt" } },
    { kind: "file", name: "romhenri.txt", fileRef: { kind: "text-file", filename: "romhenri.txt" } },
    { kind: "konsole", name: "kali.konsole", command: "cat kali.txt" },
  ];
}
