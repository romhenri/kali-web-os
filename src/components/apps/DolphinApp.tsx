"use client";

import { useEffect } from "react";
import { AppIcon } from "@/components/icons";
import { RubberBand } from "@/components/selection/RubberBand";
import { SelectionContextMenu, type ContextMenuEntry } from "@/components/selection/SelectionContextMenu";
import { useIconSurface } from "@/components/selection/useIconSurface";
import { DOLPHIN_FOLDER_TREE, getDolphinBreadcrumb, listDolphinFiles } from "@/lib/apps/dolphin-files";
import { useDolphinStore } from "@/lib/apps/dolphin-store";
import { openKateWithFile } from "@/lib/apps/kate-store";
import type { SiteContent } from "@/lib/content/types";
import {
  fileItemIdForRef,
  folderItemId,
  isFolderVisible,
  isFsItemGone,
  listTrashEntries,
  nearestVisibleFolder,
  type FsItemId,
} from "@/lib/files/items";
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
}

export function DolphinApp({ content }: DolphinAppProps) {
  const folder = useDolphinStore((state) => state.currentFolder);
  const openFolder = useDolphinStore((state) => state.openFolder);
  const trashedIds = useFilesStore((state) => state.trashedIds);
  const destroyedIds = useFilesStore((state) => state.destroyedIds);
  const moveToTrash = useFilesStore((state) => state.moveToTrash);
  const restore = useFilesStore((state) => state.restore);
  const destroy = useFilesStore((state) => state.destroy);
  const emptyTrash = useFilesStore((state) => state.emptyTrash);

  const fsState = { trashedIds, destroyedIds };
  const inTrash = folder === "trash";

  // When the folder being viewed (or an ancestor of it) gets trashed —
  // possibly from the desktop or another surface — this window falls back to
  // the closest folder that still exists rather than stranding the visitor
  // in a dead view.
  useEffect(() => {
    const target = nearestVisibleFolder(folder, { trashedIds, destroyedIds });
    if (target !== folder) openFolder(target);
  }, [folder, trashedIds, destroyedIds, openFolder]);

  const entries: DolphinEntry[] = inTrash
    ? listTrashEntries(fsState)
    : [
        ...DOLPHIN_FOLDER_TREE[folder].subfolders
          .filter((subFolder) => isFolderVisible(subFolder, fsState))
          .map((subFolder) => ({
            id: folderItemId(subFolder) as FsItemId,
            label: DOLPHIN_FOLDER_TREE[subFolder].label,
            icon: (subFolder === "trash" ? "trash" : "documents") as IconId,
            onOpen: () => openFolder(subFolder),
          })),
        ...listDolphinFiles(content)[folder]
          .map((file) => ({
            id: fileItemIdForRef(file.fileRef),
            label: file.name,
            icon: "kate" as IconId,
            onOpen: () => openKateWithFile(file.fileRef),
          }))
          .filter((entry) => !isFsItemGone(entry.id, fsState)),
      ];

  const breadcrumb = getDolphinBreadcrumb(folder);

  const {
    containerRef,
    band,
    isSelected,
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
    return [
      {
        label: "Open",
        onSelect: () => {
          for (const id of targetIds) entries.find((entry) => entry.id === id)?.onOpen?.();
          clearSelection();
        },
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
    return [selectAllEntry];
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
            <button type="button" onClick={() => openFolder(segment)} className="hover:underline">
              {segment === "root" ? "~" : DOLPHIN_FOLDER_TREE[segment].label}
            </button>
          </span>
        ))}
      </div>

      <div
        ref={containerRef}
        {...surfaceProps}
        className="relative flex-1 overflow-y-auto p-3 select-none outline-none"
      >
        <div className="grid grid-cols-4 gap-3">
          {entries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              {...itemProps(entry.id)}
              className="flex flex-col items-center gap-1 rounded p-2 hover:bg-white/10"
              style={
                isSelected(entry.id)
                  ? { backgroundColor: accentRgba(0.3), outline: `1px solid ${accentRgba(0.7)}` }
                  : undefined
              }
            >
              <AppIcon id={entry.icon} className="h-8 w-8" />
              <span className="truncate text-xs">{entry.label}</span>
            </button>
          ))}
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
  );
}
