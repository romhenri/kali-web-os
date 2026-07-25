import { DOLPHIN_FOLDER_TREE, type DolphinFolder } from "@/lib/apps/dolphin-files";
import {
  EMPTY_FS_STATE,
  effectiveFolderParent,
  fsItemParent,
  isFolderVisible,
  type FsItemId,
  type FsState,
} from "./items";

/**
 * Folders that can never be *moved* (they can still *receive* moves). Home is
 * the root and has no id of its own; Documents and Trash are simultaneously
 * desktop shortcuts, Places rows, and hardcoded roles in the store — moving
 * them is where the cross-surface sync bugs live, so we fence them off. Every
 * other folder (projects, experience, and any future folder) is movable. See
 * the grilling decisions in STORAGE.md.
 */
export const LOCKED_FOLDERS: readonly DolphinFolder[] = ["root", "documents", "trash"];

/** Whether an item may be picked up and moved at all. */
export function isMovable(id: FsItemId): boolean {
  if (id.startsWith("file:")) return true;
  if (id.startsWith("folder:")) {
    const folder = id.slice("folder:".length) as DolphinFolder;
    return !LOCKED_FOLDERS.includes(folder);
  }
  // Desktop shortcuts and the kali.konsole launcher are baseline fixtures.
  return false;
}

/** The folder an item currently lives in, after the move overlay is applied. */
export function itemCurrentFolder(id: FsItemId, state: FsState): DolphinFolder {
  const parent = fsItemParent(id, state);
  return parent === null ? "root" : (parent.slice("folder:".length) as DolphinFolder);
}

/** The folder an item lives in with no overlay applied — its home in the baseline. */
export function baselineFolder(id: FsItemId): DolphinFolder {
  return itemCurrentFolder(id, EMPTY_FS_STATE);
}

/** Whether `folder` sits somewhere inside `ancestor` in the effective tree. */
function isFolderDescendant(folder: DolphinFolder, ancestor: DolphinFolder, state: FsState): boolean {
  const seen = new Set<DolphinFolder>();
  let current = effectiveFolderParent(folder, state);
  while (current && !seen.has(current)) {
    if (current === ancestor) return true;
    seen.add(current);
    current = effectiveFolderParent(current, state);
  }
  return false;
}

/**
 * The invariant every move must satisfy — the guard the store enforces on
 * write, regardless of which gesture (menu / cut-paste / drag) requested it.
 * Trash is never a move destination (Move-to-Trash owns that), a destination
 * must exist, and a folder can never land inside itself or its own subtree.
 */
export function canMoveInto(id: FsItemId, dest: DolphinFolder, state: FsState): boolean {
  if (!isMovable(id)) return false;
  if (dest === "trash") return false;
  if (!isFolderVisible(dest, state)) return false;
  if (id.startsWith("folder:")) {
    const folder = id.slice("folder:".length) as DolphinFolder;
    if (dest === folder || isFolderDescendant(dest, folder, state)) return false;
  }
  return true;
}

/**
 * The destinations a move gesture offers for `id`: every valid target
 * (`canMoveInto`) except the folder the item already sits in — moving
 * something into where it already is would be a no-op. Derived from the tree,
 * so future folders appear automatically.
 */
export function moveDestinations(id: FsItemId, state: FsState): DolphinFolder[] {
  if (!isMovable(id)) return [];
  const current = itemCurrentFolder(id, state);
  return (Object.keys(DOLPHIN_FOLDER_TREE) as DolphinFolder[]).filter(
    (dest) => dest !== current && canMoveInto(id, dest, state),
  );
}

/**
 * The destinations a "Move to" gesture may offer for a *whole selection* — the
 * intersection of every selected item's destinations, so a batch move only
 * lists folders all of them can reach. Shared by Dolphin and the desktop grid.
 */
export function sharedMoveDestinations(ids: FsItemId[], state: FsState): DolphinFolder[] {
  const movable = ids.filter(isMovable);
  if (movable.length === 0) return [];
  let shared: DolphinFolder[] | null = null;
  for (const id of movable) {
    const own = moveDestinations(id, state);
    shared = shared === null ? own : shared.filter((dest) => own.includes(dest));
  }
  return shared ?? [];
}

/** A folder's display label — "Home" for root, else its tree label. */
export function folderLabel(folder: DolphinFolder): string {
  return folder === "root" ? "Home" : DOLPHIN_FOLDER_TREE[folder].label;
}
