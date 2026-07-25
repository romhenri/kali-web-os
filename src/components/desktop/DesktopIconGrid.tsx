"use client";

import { AppIcon } from "@/components/icons";
import { RubberBand } from "@/components/selection/RubberBand";
import { SelectionContextMenu, type ContextMenuEntry } from "@/components/selection/SelectionContextMenu";
import { useIconSurface } from "@/components/selection/useIconSurface";
import { type DolphinFolder } from "@/lib/apps/dolphin-files";
import { openDolphinAt } from "@/lib/apps/dolphin-store";
import { type HomeItem } from "@/lib/apps/home-items";
import { openKateWithFile } from "@/lib/apps/kate-store";
import { openLeafpadWithFile } from "@/lib/apps/leafpad-store";
import { openTerminalWithCommand } from "@/lib/apps/terminal-store";
import type { SiteContent } from "@/lib/content/types";
import { resolveHomeItems } from "@/lib/files/contents";
import { homeItemId, isFsItemGone, type FsItemId, type FsState } from "@/lib/files/items";
import { folderLabel, isMovable, sharedMoveDestinations } from "@/lib/files/move";
import { useFilesStore } from "@/lib/files/store";
import type { IconId } from "@/lib/icons/registry";
import { accentRgba } from "@/lib/settings/accents";

interface DesktopIconGridProps {
  content: SiteContent;
}

interface DolphinShortcut {
  kind: "dolphin";
  id: FsItemId;
  icon: IconId;
  label: string;
  folder: DolphinFolder;
}

interface HomeShortcut {
  kind: "home";
  id: FsItemId;
  icon: IconId;
  label: string;
  item: HomeItem;
}

type DesktopShortcut = DolphinShortcut | HomeShortcut;

// Home/Documents/Trash open at the matching folder — see
// src/lib/apps/dolphin-files.ts's DOLPHIN_FOLDER_TREE, the single source of
// truth both this grid and Dolphin's own navigation read from, so the two
// can never drift out of sync.
const FOLDER_SHORTCUTS: DolphinShortcut[] = [
  { kind: "dolphin", id: "desktop:home", icon: "home", label: "Home", folder: "root" },
  { kind: "dolphin", id: "desktop:documents", icon: "documents", label: "Documents", folder: "documents" },
  { kind: "dolphin", id: "desktop:trash", icon: "trash", label: "Trash", folder: "trash" },
];

/**
 * The homescreen *is* the Home folder for anything that lives directly in
 * root — derived straight from home-items.ts's listHomeItems, the same list
 * Dolphin's Home view renders, so the two can never show something the
 * other doesn't (or trash one without trashing the other).
 */
function homeShortcuts(content: SiteContent, state: FsState): HomeShortcut[] {
  return resolveHomeItems(content, state).map((item) => ({
    kind: "home",
    id: homeItemId(item),
    icon:
      item.kind === "konsole" ? "terminal" : item.fileRef.kind === "text-file" ? "text-file" : "kate",
    label: item.name,
    item,
  }));
}

// Plain .txt files (no CMS content of their own) default-open in Leafpad;
// everything else Kate can open (about/resume/project/experience) stays Kate.
function openShortcut(shortcut: DesktopShortcut) {
  if (shortcut.kind === "dolphin") {
    openDolphinAt(shortcut.folder);
  } else if (shortcut.item.kind === "konsole") {
    openTerminalWithCommand(shortcut.item.command);
  } else if (shortcut.item.fileRef.kind === "text-file") {
    openLeafpadWithFile(shortcut.item.fileRef);
  } else {
    openKateWithFile(shortcut.item.fileRef);
  }
}

export function DesktopIconGrid({ content }: DesktopIconGridProps) {
  const trashedIds = useFilesStore((state) => state.trashedIds);
  const destroyedIds = useFilesStore((state) => state.destroyedIds);
  const movedIds = useFilesStore((state) => state.movedIds);
  const moveToTrash = useFilesStore((state) => state.moveToTrash);
  const move = useFilesStore((state) => state.move);
  const fsState = { trashedIds, destroyedIds, movedIds };

  const allShortcuts: DesktopShortcut[] = [...FOLDER_SHORTCUTS, ...homeShortcuts(content, fsState)];
  const shortcuts = allShortcuts.filter((shortcut) => !isFsItemGone(shortcut.id, fsState));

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
    orderedIds: shortcuts.map((shortcut) => shortcut.id),
    columns: 1,
    onOpen: (id) => {
      const shortcut = shortcuts.find((candidate) => candidate.id === id);
      if (shortcut) openShortcut(shortcut);
    },
    onTrash: (ids) => moveToTrash(ids as FsItemId[]),
  });

  // "Move to ▸" — the destinations valid for every selected desktop file.
  // Locked shortcuts (Home/Documents/Trash) aren't movable, so a selection
  // that includes one offers no shared destinations and the entry disables.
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

  const menuEntries: ContextMenuEntry[] =
    contextMenu && contextMenu.targetIds.length > 0
      ? [
          {
            label: "Open",
            onSelect: () => {
              for (const id of contextMenu.targetIds) {
                const shortcut = shortcuts.find((candidate) => candidate.id === id);
                if (shortcut) openShortcut(shortcut);
              }
              clearSelection();
            },
          },
          (() => {
            const submenu = moveSubmenu(contextMenu.targetIds as FsItemId[]);
            return { label: "Move to", submenu, disabled: submenu.length === 0 };
          })(),
          {
            label: "Move to Trash",
            onSelect: () => {
              moveToTrash(contextMenu.targetIds as FsItemId[]);
              clearSelection();
            },
          },
        ]
      : [{ label: "Select All", onSelect: selectAll }];

  return (
    // The surface spans the whole desktop (not just the icon column) so a
    // rubber band can start from any empty patch of wallpaper; windows and
    // the taskbar render above it and swallow their own pointer events.
    <div ref={containerRef} {...surfaceProps} className="absolute inset-0 z-0 select-none outline-none">
      <div className="absolute top-4 left-4 grid grid-cols-1 gap-4">
        {shortcuts.map((shortcut) => (
          <button
            key={shortcut.id}
            type="button"
            {...itemProps(shortcut.id)}
            className="flex w-20 flex-col items-center gap-1 rounded p-1 text-xs text-cyan-100 hover:bg-white/10 focus:bg-white/10 focus:outline-none"
            style={
              isSelected(shortcut.id)
                ? { backgroundColor: accentRgba(0.18), outline: `1px solid ${accentRgba(0.5)}` }
                : undefined
            }
          >
            <AppIcon id={shortcut.icon} className="h-10 w-10" />
            <span className="text-center leading-tight wrap-break-word">{shortcut.label}</span>
          </button>
        ))}
      </div>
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
  );
}
