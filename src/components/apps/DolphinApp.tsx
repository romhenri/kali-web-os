"use client";

import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { AppIcon } from "@/components/icons";
import { RubberBand } from "@/components/selection/RubberBand";
import { SelectionContextMenu, type ContextMenuEntry } from "@/components/selection/SelectionContextMenu";
import { useIconSurface } from "@/components/selection/useIconSurface";
import {
  DOLPHIN_FOLDER_TREE,
  DOLPHIN_PLACES,
  type DolphinFolder,
} from "@/lib/apps/dolphin-files";
import { useDolphinStore } from "@/lib/apps/dolphin-store";
import { openKateWithFile } from "@/lib/apps/kate-store";
import { openLeafpadWithFile } from "@/lib/apps/leafpad-store";
import { openTerminalWithCommand } from "@/lib/apps/terminal-store";
import type { SiteContent } from "@/lib/content/types";
import {
  resolveActivePlace,
  resolveBreadcrumb,
  resolveFolderFiles,
  resolveHomeItems,
  resolveSubfolders,
} from "@/lib/files/contents";
import {
  fileItemIdForRef,
  folderItemId,
  homeItemId,
  isFolderVisible,
  isFsItemGone,
  listTrashEntries,
  nearestVisibleFolder,
  type FsItemId,
} from "@/lib/files/items";
import { folderLabel, isMovable, sharedMoveDestinations } from "@/lib/files/move";
import { useFilesStore } from "@/lib/files/store";
import type { IconId } from "@/lib/icons/registry";
import { accentRgba } from "@/lib/settings/accents";

interface DolphinAppProps {
  content: SiteContent;
}

/** One selectable tile in the folder view — a subfolder, a file, or a trashed item. */
interface DolphinEntry {
  id: FsItemId;
  label: string;
  icon: IconId;
  onOpen?: () => void;
  /** The folder this entry *is*, when it's a folder — the drop target for a move. */
  dropFolder?: DolphinFolder;
}

export function DolphinApp({ content }: DolphinAppProps) {
  const folder = useDolphinStore((state) => state.currentFolder);
  const openFolder = useDolphinStore((state) => state.openFolder);
  const trashedIds = useFilesStore((state) => state.trashedIds);
  const destroyedIds = useFilesStore((state) => state.destroyedIds);
  const movedIds = useFilesStore((state) => state.movedIds);
  const moveToTrash = useFilesStore((state) => state.moveToTrash);
  const restore = useFilesStore((state) => state.restore);
  const destroy = useFilesStore((state) => state.destroy);
  const move = useFilesStore((state) => state.move);
  const emptyTrash = useFilesStore((state) => state.emptyTrash);

  const fsState = { trashedIds, destroyedIds, movedIds };
  const inTrash = folder === "trash";

  // The Cut clipboard: ids waiting to be Pasted into another folder. Lives in
  // component state so it survives navigation between folders (the window
  // stays mounted) but resets when Dolphin closes.
  const [cutIds, setCutIds] = useState<FsItemId[]>([]);
  // The ids currently being dragged, and the folder hovered as a drop target.
  const draggedIdsRef = useRef<FsItemId[]>([]);
  const [dropTarget, setDropTarget] = useState<DolphinFolder | null>(null);

  // When the folder being viewed (or an ancestor of it) gets trashed —
  // possibly from the desktop or another surface — this window falls back to
  // the closest folder that still exists rather than stranding the visitor
  // in a dead view.
  useEffect(() => {
    const target = nearestVisibleFolder(folder, fsState);
    if (target !== folder) openFolder(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folder, trashedIds, destroyedIds, movedIds, openFolder]);

  // Home's contents (files *and* the kali.konsole launcher) come from the
  // same resolver the desktop renders — so a move in or out of Home shows up
  // in both places. Every other folder is a plain, move-aware file listing.
  // Home's plain .txt files default to Leafpad; everything else opens in Kate.
  const fileEntries: DolphinEntry[] =
    folder === "root"
      ? resolveHomeItems(content, fsState).map((item) => ({
          id: homeItemId(item),
          label: item.name,
          icon: (item.kind === "konsole"
            ? "terminal"
            : item.fileRef.kind === "text-file"
              ? "text-file"
              : "kate") as IconId,
          onOpen: () =>
            item.kind === "konsole"
              ? openTerminalWithCommand(item.command)
              : item.fileRef.kind === "text-file"
                ? openLeafpadWithFile(item.fileRef)
                : openKateWithFile(item.fileRef),
        }))
      : resolveFolderFiles(folder, content, fsState).map((file) => ({
          id: fileItemIdForRef(file.fileRef),
          label: file.name,
          icon: "kate" as IconId,
          onOpen: () => openKateWithFile(file.fileRef),
        }));

  const entries: DolphinEntry[] = inTrash
    ? listTrashEntries(fsState)
    : [
        ...resolveSubfolders(folder, fsState).map((subFolder) => ({
          id: folderItemId(subFolder) as FsItemId,
          label: DOLPHIN_FOLDER_TREE[subFolder].label,
          icon: (subFolder === "trash" ? "trash" : "documents") as IconId,
          onOpen: () => openFolder(subFolder),
          dropFolder: subFolder,
        })),
        ...fileEntries.filter((entry) => !isFsItemGone(entry.id, fsState)),
      ];

  const breadcrumb = resolveBreadcrumb(folder, fsState);
  const places = DOLPHIN_PLACES.filter((place) => isFolderVisible(place.folder, fsState));
  const activePlace = resolveActivePlace(folder, fsState);

  const {
    containerRef,
    band,
    isSelected,
    selectedIds,
    clearSelection,
    selectAll,
    contextMenu,
    closeContextMenu,
    surfaceProps,
    itemProps,
  } = useIconSurface({
    orderedIds: entries.map((entry) => entry.id),
    columns: 4,
    // Trashed items can't open — a plain click just selects them, ready for
    // Restore / Delete Permanently.
    clickSelects: inTrash,
    onOpen: inTrash
      ? undefined
      : (id) => entries.find((entry) => entry.id === id)?.onOpen?.(),
    // Inside Trash the Delete key skips the round trip and deletes
    // permanently, like Dolphin's own trash view.
    onTrash: inTrash ? (ids) => destroy(ids as FsItemId[]) : (ids) => moveToTrash(ids as FsItemId[]),
  });

  // A selection is meaningless once the view changes underneath it — without
  // this, Delete/Enter after navigating would act on items from the previous
  // folder that are no longer even rendered.
  useEffect(() => {
    clearSelection();
  }, [folder, clearSelection]);

  function pasteInto(dest: DolphinFolder) {
    if (cutIds.length === 0) return;
    move(cutIds, dest);
    setCutIds([]);
    clearSelection();
  }

  // Cut (Ctrl+X) / Paste (Ctrl+V) / Escape-cancels-cut, layered on top of the
  // shared surface keys (arrows, Delete, Ctrl+A, …).
  const { onKeyDown: surfaceKeyDown, ...surfaceRest } = surfaceProps;
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const mod = event.ctrlKey || event.metaKey;
    if (mod && (event.key === "x" || event.key === "X")) {
      const movable = (selectedIds as FsItemId[]).filter(isMovable);
      if (movable.length > 0) {
        event.preventDefault();
        setCutIds(movable);
      }
      return;
    }
    if (mod && (event.key === "v" || event.key === "V")) {
      if (cutIds.length > 0 && !inTrash) {
        event.preventDefault();
        pasteInto(folder);
      }
      return;
    }
    if (event.key === "Escape" && cutIds.length > 0) setCutIds([]);
    surfaceKeyDown?.(event);
  }

  // Drag & drop: pick up movable tiles, drop them on a folder tile, a
  // breadcrumb ancestor, or a Places row. Dropping on Trash routes to
  // Move-to-Trash so each target keeps one meaning.
  function handleDragStart(id: FsItemId, event: DragEvent) {
    if (!isMovable(id)) {
      event.preventDefault();
      return;
    }
    const movable = (isSelected(id) ? (selectedIds as FsItemId[]) : [id]).filter(isMovable);
    draggedIdsRef.current = movable;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", movable.join(","));
  }

  function dropOnFolder(dest: DolphinFolder) {
    const ids = draggedIdsRef.current;
    draggedIdsRef.current = [];
    setDropTarget(null);
    if (ids.length === 0) return;
    if (dest === "trash") moveToTrash(ids);
    else move(ids, dest);
    clearSelection();
  }

  function folderDropProps(dest: DolphinFolder) {
    return {
      onDragOver: (event: DragEvent) => {
        if (draggedIdsRef.current.length === 0) return;
        event.preventDefault();
        setDropTarget(dest);
      },
      onDragLeave: () => setDropTarget((current) => (current === dest ? null : current)),
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        dropOnFolder(dest);
      },
    };
  }

  /** The "Move to ▸" destinations valid for *every* item in the batch. */
  function moveSubmenu(targetIds: FsItemId[]): ContextMenuEntry[] {
    const movable = targetIds.filter(isMovable);
    return sharedMoveDestinations(targetIds, fsState).map((dest) => ({
      label: folderLabel(dest),
      onSelect: () => {
        move(movable, dest);
        clearSelection();
      },
    }));
  }

  function itemMenuEntries(targetIds: FsItemId[]): ContextMenuEntry[] {
    if (inTrash) {
      return [
        {
          label: "Restore",
          onSelect: () => {
            restore(targetIds);
            clearSelection();
          },
        },
        {
          label: "Delete Permanently",
          onSelect: () => {
            destroy(targetIds);
            clearSelection();
          },
        },
      ];
    }
    const movable = targetIds.filter(isMovable);
    const submenu = moveSubmenu(targetIds);
    return [
      {
        label: "Open",
        onSelect: () => {
          for (const id of targetIds) entries.find((entry) => entry.id === id)?.onOpen?.();
          clearSelection();
        },
      },
      {
        label: "Cut",
        disabled: movable.length === 0,
        onSelect: () => setCutIds(movable),
      },
      {
        label: "Move to",
        submenu,
        disabled: submenu.length === 0,
      },
      {
        label: "Move to Trash",
        onSelect: () => {
          moveToTrash(targetIds);
          clearSelection();
        },
      },
    ];
  }

  function backgroundMenuEntries(): ContextMenuEntry[] {
    const selectAllEntry: ContextMenuEntry = {
      label: "Select All",
      onSelect: selectAll,
      disabled: entries.length === 0,
    };
    if (inTrash) {
      return [
        selectAllEntry,
        { label: "Empty Trash", onSelect: emptyTrash, disabled: entries.length === 0 },
      ];
    }
    return [
      selectAllEntry,
      { label: "Paste", onSelect: () => pasteInto(folder), disabled: cutIds.length === 0 },
    ];
  }

  const menuEntries = contextMenu
    ? contextMenu.targetIds.length > 0
      ? itemMenuEntries(contextMenu.targetIds as FsItemId[])
      : backgroundMenuEntries()
    : [];

  return (
    <div className="flex h-full flex-col bg-[#0d1117] text-sm text-cyan-50">
      <div className="flex items-center gap-1 border-b border-white/10 px-3 py-1.5 text-xs text-cyan-100/70">
        {breadcrumb.map((segment, index) => (
          <span key={segment} className="flex items-center gap-1">
            {index > 0 && <span>/</span>}
            <button
              type="button"
              onClick={() => openFolder(segment)}
              {...folderDropProps(segment)}
              className="rounded px-1 hover:underline"
              style={
                dropTarget === segment ? { backgroundColor: accentRgba(0.3) } : undefined
              }
            >
              {segment === "root" ? "~" : DOLPHIN_FOLDER_TREE[segment].label}
            </button>
          </span>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        <nav
          aria-label="Places"
          className="w-40 shrink-0 overflow-y-auto border-r border-white/10 py-2"
        >
          <p className="px-3 pb-1 text-[10px] tracking-wide text-cyan-100/40 uppercase">Places</p>
          {places.map((place) => (
            <button
              key={place.folder}
              type="button"
              aria-current={place.folder === activePlace ? "page" : undefined}
              onClick={() => openFolder(place.folder)}
              {...folderDropProps(place.folder)}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-white/10"
              style={
                dropTarget === place.folder
                  ? { backgroundColor: accentRgba(0.3) }
                  : place.folder === activePlace
                    ? { backgroundColor: accentRgba(0.22) }
                    : undefined
              }
            >
              <AppIcon id={place.icon} className="h-4 w-4 shrink-0" />
              <span className="truncate">{place.label}</span>
            </button>
          ))}
        </nav>

        <div
          ref={containerRef}
          {...surfaceRest}
          onKeyDown={handleKeyDown}
          className="relative flex-1 overflow-y-auto p-3 select-none outline-none"
        >
          <div className="grid grid-cols-4 gap-3">
            {entries.map((entry) => {
              const isDropFolder = entry.dropFolder !== undefined;
              return (
                <button
                  key={entry.id}
                  type="button"
                  {...itemProps(entry.id)}
                  draggable={!inTrash && isMovable(entry.id)}
                  onDragStart={(event) => handleDragStart(entry.id, event)}
                  {...(isDropFolder ? folderDropProps(entry.dropFolder!) : {})}
                  className="flex flex-col items-center gap-1 rounded p-2 hover:bg-white/10"
                  style={
                    isDropFolder && dropTarget === entry.dropFolder
                      ? { backgroundColor: accentRgba(0.3), outline: `1px solid ${accentRgba(0.6)}` }
                      : isSelected(entry.id)
                        ? {
                            backgroundColor: accentRgba(0.18),
                            outline: `1px solid ${accentRgba(0.5)}`,
                          }
                        : undefined
                  }
                >
                  <AppIcon
                    id={entry.icon}
                    className={`h-8 w-8 ${cutIds.includes(entry.id) ? "opacity-40" : ""}`}
                  />
                  <span className={`truncate text-xs ${cutIds.includes(entry.id) ? "opacity-40" : ""}`}>
                    {entry.label}
                  </span>
                </button>
              );
            })}
          </div>
          {entries.length === 0 && (
            <p className="text-xs text-cyan-100/40">
              {inTrash ? "Trash is empty." : "This folder is empty."}
            </p>
          )}
          <RubberBand band={band} />
          {contextMenu && (
            <SelectionContextMenu
              x={contextMenu.x}
              y={contextMenu.y}
              entries={menuEntries}
              onClose={closeContextMenu}
            />
          )}
        </div>
      </div>
    </div>
  );
}
