import {
  DOLPHIN_FOLDER_TREE,
  DOLPHIN_PLACES,
  listDolphinFiles,
  type DolphinFile,
  type DolphinFileRef,
  type DolphinFolder,
} from "@/lib/apps/dolphin-files";
import { listHomeItems, type HomeItem } from "@/lib/apps/home-items";
import type { SiteContent } from "@/lib/content/types";
import {
  effectiveFolderParent,
  fileItemIdForRef,
  isFolderVisible,
  isFsItemGone,
  type FsItemId,
  type FsState,
} from "./items";

/**
 * Every file the baseline places, tagged with the folder it starts in. This
 * is the single list both the Dolphin folder views and the Home/desktop
 * resolvers read, so a move is reflected identically wherever a file can show
 * up — the "one shared resolver" the storage model promises (see STORAGE.md).
 */
interface PlacedFile {
  id: FsItemId;
  name: string;
  fileRef: DolphinFileRef;
  baselineFolder: DolphinFolder;
}

function baselineFiles(content: SiteContent): PlacedFile[] {
  const placed: PlacedFile[] = [];

  // Home's files come from listHomeItems (the konsole launcher isn't a file
  // and never moves, so it's resolved separately in resolveHomeItems).
  for (const item of listHomeItems()) {
    if (item.kind !== "file") continue;
    placed.push({
      id: fileItemIdForRef(item.fileRef),
      name: item.name,
      fileRef: item.fileRef,
      baselineFolder: "root",
    });
  }

  const listed = listDolphinFiles(content);
  for (const folder of ["documents", "projects", "experience"] as DolphinFolder[]) {
    for (const file of listed[folder]) {
      placed.push({
        id: fileItemIdForRef(file.fileRef),
        name: file.name,
        fileRef: file.fileRef,
        baselineFolder: folder,
      });
    }
  }

  return placed;
}

/** The folder a placed file lives in once the move overlay is applied. */
function effectiveFolder(file: PlacedFile, state: FsState): DolphinFolder {
  return state.movedIds[file.id] ?? file.baselineFolder;
}

/**
 * The path from Home down to `folder`, inclusive, after moves — the overlay
 * version of `getDolphinBreadcrumb`. A moved folder's trail runs through its
 * new parent, so the breadcrumb never shows a stale ancestry. (`getDolphinBreadcrumb`
 * itself can't consult the overlay: it lives in dolphin-files.ts, which the
 * items/overlay layer imports, so the dependency only flows one way.)
 */
export function resolveBreadcrumb(folder: DolphinFolder, state: FsState): DolphinFolder[] {
  const trail: DolphinFolder[] = [];
  const seen = new Set<DolphinFolder>();
  let current: DolphinFolder | null = folder;
  while (current && !seen.has(current)) {
    trail.unshift(current);
    seen.add(current);
    current = effectiveFolderParent(current, state);
  }
  return trail;
}

/** The Places row that reads as current for `folder` after moves — its deepest place ancestor. */
export function resolveActivePlace(folder: DolphinFolder, state: FsState): DolphinFolder {
  const places = DOLPHIN_PLACES.map((place) => place.folder);
  return resolveBreadcrumb(folder, state).filter((segment) => places.includes(segment)).at(-1) ?? "root";
}

/**
 * The visible subfolders of `folder` after moves — a folder re-parented by
 * the overlay shows up under its new parent, not its static one. Folders that
 * are gone are dropped.
 */
export function resolveSubfolders(folder: DolphinFolder, state: FsState): DolphinFolder[] {
  return (Object.keys(DOLPHIN_FOLDER_TREE) as DolphinFolder[]).filter(
    (candidate) =>
      candidate !== "root" &&
      isFolderVisible(candidate, state) &&
      effectiveFolderParent(candidate, state) === folder,
  );
}

/**
 * The files Dolphin lists inside `folder`, after moves — moved-in files
 * appear, moved-out files don't. Gone files (trashed/destroyed, directly or
 * via an ancestor) are dropped, matching how the folder view rendered before
 * moves existed.
 */
export function resolveFolderFiles(
  folder: DolphinFolder,
  content: SiteContent,
  state: FsState,
): DolphinFile[] {
  return baselineFiles(content)
    .filter((file) => !isFsItemGone(file.id, state) && effectiveFolder(file, state) === folder)
    .map((file) => ({ name: file.name, fileRef: file.fileRef }));
}

/**
 * What lives directly in Home, after moves — the one list both the desktop
 * grid and Dolphin's Home view render, so the two can't disagree about what
 * Home contains. The konsole launcher is a fixed, unmovable fixture; text
 * files stay unless moved out; any file moved *into* root joins the list.
 * Gone items are left in (callers filter them, exactly as they did with the
 * static listHomeItems).
 */
export function resolveHomeItems(content: SiteContent, state: FsState): HomeItem[] {
  const items: HomeItem[] = [];

  for (const item of listHomeItems()) {
    if (item.kind === "konsole") {
      items.push(item);
      continue;
    }
    if ((state.movedIds[fileItemIdForRef(item.fileRef)] ?? "root") === "root") {
      items.push(item);
    }
  }

  for (const file of baselineFiles(content)) {
    if (file.baselineFolder === "root") continue; // Home's own files handled above.
    if (effectiveFolder(file, state) === "root") {
      items.push({ kind: "file", name: file.name, fileRef: file.fileRef });
    }
  }

  return items;
}
