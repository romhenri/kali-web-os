import { DOLPHIN_FOLDER_TREE, type DolphinFileRef, type DolphinFolder } from "@/lib/apps/dolphin-files";
import type { HomeItem } from "@/lib/apps/home-items";
import type { IconId } from "@/lib/icons/registry";

/**
 * Identity scheme for everything the selection system can trash. Desktop
 * *bookmarks* (Home/Documents/Trash) and the Dolphin folders they open are
 * distinct items even when they share a name — trashing the "Documents"
 * bookmark only removes the bookmark, not the folder Dolphin browses (and
 * vice versa). Root-level *files* (kali.txt, romhenri.txt) work the other
 * way: the desktop icon and the Dolphin Home-folder entry are the exact
 * same FileItemId (see fileItemIdForRef) — the homescreen just renders
 * whatever's in Home, so there's nothing separate to trash.
 */
export type DesktopItemId =
  | "desktop:home"
  | "desktop:documents"
  | "desktop:trash"
  | "desktop:kali-konsole";
export type FolderItemId = `folder:${Exclude<DolphinFolder, "root">}`;
export type FileItemId =
  | "file:resume"
  | `file:project:${string}`
  | `file:experience:${string}`
  | `file:text:${string}`;
export type FsItemId = DesktopItemId | FolderItemId | FileItemId;

/**
 * The two ways an item can be gone: `trashedIds` sit in the Trash folder and
 * can be restored; `destroyedIds` are permanently deleted (Empty Trash, or
 * trashing the Trash folder itself — it can't contain itself, so deleting it
 * destroys it and everything in it). Order of `trashedIds` is deletion order,
 * which is what the Trash folder lists.
 */
export interface FsState {
  trashedIds: FsItemId[];
  destroyedIds: FsItemId[];
  /**
   * The move overlay: item id → the folder it now lives in, overriding the
   * baseline location `fsItemParent` would otherwise derive from the static
   * tree. Only *deviations* are stored — an item at its baseline location has
   * no entry here (see the files store's `move`, which deletes the key when a
   * move lands an item back where the baseline already puts it). This is the
   * third kind of logical-virtual-storage deviation, alongside trash/destroy;
   * see STORAGE.md.
   */
  movedIds: Partial<Record<FsItemId, DolphinFolder>>;
}

export const EMPTY_FS_STATE: FsState = { trashedIds: [], destroyedIds: [], movedIds: {} };

/** The trashable item standing for a file Dolphin lists. */
export function fileItemIdForRef(ref: DolphinFileRef): FileItemId {
  if (ref.kind === "resume") return "file:resume";
  if (ref.kind === "text-file") return `file:text:${ref.filename}`;
  return ref.kind === "project" ? `file:project:${ref.slug}` : `file:experience:${ref.slug}`;
}

/**
 * The trashable item standing for something listed in Home (see
 * home-items.ts) — a file resolves through the same scheme as any other
 * Dolphin-listed file; kali.konsole is a fixed id since it's a one-off,
 * not a generalizable shortcut-creation feature.
 */
export function homeItemId(item: HomeItem): FsItemId {
  return item.kind === "file" ? fileItemIdForRef(item.fileRef) : "desktop:kali-konsole";
}

/** The trashable item standing for a Dolphin folder; root (Home) has none and can never be gone. */
export function folderItemId(folder: DolphinFolder): FolderItemId | null {
  return folder === "root" ? null : `folder:${folder}`;
}

/**
 * Containment ancestry, derived from the same DOLPHIN_FOLDER_TREE Dolphin
 * navigates — a folder's parent item is its tree parent (null once the parent
 * is root), a file's parent is the folder that lists it, and desktop
 * shortcuts float free at the top level. Text files live directly in root
 * (Home), which has no FolderItemId of its own, so they're parent-less too.
 */
export function fsItemParent(id: FsItemId, state?: FsState): FsItemId | null {
  // A move overlay wins over the static tree: the item now hangs under the
  // folder it was moved into (null when that folder is root/Home).
  const movedTo = state?.movedIds[id];
  if (movedTo !== undefined) return folderItemId(movedTo);

  if (id.startsWith("folder:")) {
    const folder = id.slice("folder:".length) as Exclude<DolphinFolder, "root">;
    return folderItemId(DOLPHIN_FOLDER_TREE[folder].parent ?? "root");
  }
  if (id === "file:resume") return "folder:documents";
  if (id.startsWith("file:project:")) return "folder:projects";
  if (id.startsWith("file:experience:")) return "folder:experience";
  return null;
}

/** True when the item — or any folder containing it — is trashed or destroyed. */
export function isFsItemGone(id: FsItemId, state: FsState): boolean {
  // `seen` guards against a corrupted move overlay forming a parent cycle:
  // writes are cycle-checked (see canMoveInto), but a hand-edited localStorage
  // shouldn't be able to hang the walk.
  const seen = new Set<FsItemId>();
  let current: FsItemId | null = id;
  while (current && !seen.has(current)) {
    if (state.trashedIds.includes(current) || state.destroyedIds.includes(current)) return true;
    seen.add(current);
    current = fsItemParent(current, state);
  }
  return false;
}

export function isFolderVisible(folder: DolphinFolder, state: FsState): boolean {
  const itemId = folderItemId(folder);
  return itemId === null || !isFsItemGone(itemId, state);
}

/**
 * A folder's parent after the move overlay is applied — the folder it was
 * moved into, else its static tree parent. Movable folders (projects,
 * experience, future folders) can be re-parented, so containment questions
 * must resolve through this rather than DOLPHIN_FOLDER_TREE directly.
 */
export function effectiveFolderParent(folder: DolphinFolder, state: FsState): DolphinFolder | null {
  const id = folderItemId(folder);
  const movedTo = id ? state.movedIds[id] : undefined;
  if (movedTo !== undefined) return movedTo;
  return DOLPHIN_FOLDER_TREE[folder].parent;
}

/**
 * Where a Dolphin window lands when the folder it's viewing (or one of that
 * folder's ancestors) gets trashed: the closest ancestor that still exists,
 * bottoming out at root, which is undeletable.
 */
export function nearestVisibleFolder(folder: DolphinFolder, state: FsState): DolphinFolder {
  const seen = new Set<DolphinFolder>();
  let current: DolphinFolder = folder;
  while (!isFolderVisible(current, state) && !seen.has(current)) {
    seen.add(current);
    current = effectiveFolderParent(current, state) ?? "root";
  }
  return current;
}

export interface TrashEntry {
  id: FsItemId;
  label: string;
  icon: IconId;
}

function trashLabel(id: FsItemId): string {
  if (id === "desktop:home") return "Home";
  if (id === "desktop:documents") return "Documents";
  if (id === "desktop:trash") return "Trash";
  if (id === "desktop:kali-konsole") return "kali.konsole";
  if (id === "file:resume") return "resume.pdf";
  if (id.startsWith("file:project:")) return `${id.slice("file:project:".length)}.md`;
  if (id.startsWith("file:experience:")) return `${id.slice("file:experience:".length)}.md`;
  if (id.startsWith("file:text:")) return id.slice("file:text:".length);
  const folder = id.slice("folder:".length) as Exclude<DolphinFolder, "root">;
  return DOLPHIN_FOLDER_TREE[folder].label;
}

function trashIcon(id: FsItemId): IconId {
  if (id === "desktop:home") return "home";
  if (id === "desktop:trash") return "trash";
  if (id === "desktop:kali-konsole") return "terminal";
  if (id === "desktop:documents" || id.startsWith("folder:")) return "documents";
  if (id.startsWith("file:text:")) return "text-file";
  return "kate";
}

/** True when a folder above the item is permanently gone, making the item unrecoverable. */
function hasDestroyedAncestor(id: FsItemId, state: FsState): boolean {
  const seen = new Set<FsItemId>();
  let current = fsItemParent(id, state);
  while (current && !seen.has(current)) {
    if (state.destroyedIds.includes(current)) return true;
    seen.add(current);
    current = fsItemParent(current, state);
  }
  return false;
}

/**
 * What the Trash folder shows: every trashed item, in deletion order —
 * except items whose containing folder was destroyed, for which Restore
 * could never bring anything back. (A merely *trashed* ancestor keeps the
 * item listed: restoring the folder revives its contents.)
 */
export function listTrashEntries(state: FsState): TrashEntry[] {
  return state.trashedIds
    .filter((id) => !hasDestroyedAncestor(id, state))
    .map((id) => ({ id, label: trashLabel(id), icon: trashIcon(id) }));
}
