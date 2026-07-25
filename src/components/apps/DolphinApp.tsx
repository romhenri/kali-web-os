"use client";

import { useEffect } from "react";
import { AppIcon } from "@/components/icons";
import { RubberBand } from "@/components/selection/RubberBand";
import { SelectionContextMenu, type ContextMenuEntry } from "@/components/selection/SelectionContextMenu";
import { useIconSurface } from "@/components/selection/useIconSurface";
import {
  activeDolphinPlace,
  DOLPHIN_FOLDER_TREE,
  DOLPHIN_PLACES,
  getDolphinBreadcrumb,
  listDolphinFiles,
} from "@/lib/apps/dolphin-files";
import { useDolphinStore } from "@/lib/apps/dolphin-store";
import { listHomeItems } from "@/lib/apps/home-items";
import { openKateWithFile } from "@/lib/apps/kate-store";
import { openLeafpadWithFile } from "@/lib/apps/leafpad-store";
import { openTerminalWithCommand } from "@/lib/apps/terminal-store";
import type { SiteContent } from "@/lib/content/types";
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

  // Home's contents (files *and* the kali.konsole launcher) come from the
  // same list the desktop renders (see home-items.ts) — every other folder
  // is a plain, Kate-openable file listing. Home's plain .txt files default
  // to Leafpad instead, same as the desktop shortcuts.
  const fileEntries: DolphinEntry[] =
    folder === "root"
      ? listHomeItems().map((item) => ({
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
      : listDolphinFiles(content)[folder].map((file) => ({
          id: fileItemIdForRef(file.fileRef),
          label: file.name,
          icon: "kate" as IconId,
          onOpen: () => openKateWithFile(file.fileRef),
        }));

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
        ...fileEntries.filter((entry) => !isFsItemGone(entry.id, fsState)),
      ];

  const breadcrumb = getDolphinBreadcrumb(folder);
  const places = DOLPHIN_PLACES.filter((place) => isFolderVisible(place.folder, fsState));
  const activePlace = activeDolphinPlace(folder);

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
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs hover:bg-white/10"
              style={
                place.folder === activePlace ? { backgroundColor: accentRgba(0.22) } : undefined
              }
            >
              <AppIcon id={place.icon} className="h-4 w-4 shrink-0" />
              <span className="truncate">{place.label}</span>
            </button>
          ))}
        </nav>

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
                    ? { backgroundColor: accentRgba(0.18), outline: `1px solid ${accentRgba(0.5)}` }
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
    </div>
  );
}
