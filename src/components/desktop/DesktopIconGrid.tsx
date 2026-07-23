"use client";

import { AppIcon } from "@/components/icons";
import { RubberBand } from "@/components/selection/RubberBand";
import { SelectionContextMenu, type ContextMenuEntry } from "@/components/selection/SelectionContextMenu";
import { useIconSurface } from "@/components/selection/useIconSurface";
import type { DolphinFolder } from "@/lib/apps/dolphin-files";
import { openDolphinAt } from "@/lib/apps/dolphin-store";
import { openTerminalWithCommand } from "@/lib/apps/terminal-store";
import { isFsItemGone, type DesktopItemId, type FsItemId } from "@/lib/files/items";
import { useFilesStore } from "@/lib/files/store";
import type { IconId } from "@/lib/icons/registry";
import { accentRgba } from "@/lib/settings/accents";

interface DolphinShortcut {
  kind: "dolphin";
  id: DesktopItemId;
  icon: IconId;
  label: string;
  folder: DolphinFolder;
}

interface TerminalShortcut {
  kind: "terminal";
  id: DesktopItemId;
  icon: IconId;
  label: string;
  command: string;
}

type DesktopShortcut = DolphinShortcut | TerminalShortcut;

// Dolphin shortcuts open at the matching folder — see
// src/lib/apps/dolphin-files.ts's DOLPHIN_FOLDER_TREE, the single source of
// truth both this grid and Dolphin's own navigation read from, so the two
// can never drift out of sync.
const SHORTCUTS: DesktopShortcut[] = [
  { kind: "dolphin", id: "desktop:home", icon: "home", label: "Home", folder: "root" },
  { kind: "dolphin", id: "desktop:documents", icon: "documents", label: "Documents", folder: "documents" },
  { kind: "dolphin", id: "desktop:trash", icon: "trash", label: "Trash", folder: "trash" },
  { kind: "terminal", id: "desktop:kali-txt", icon: "terminal", label: "kali.txt", command: "cat kali.txt" },
];

function openShortcut(shortcut: DesktopShortcut) {
  if (shortcut.kind === "dolphin") {
    openDolphinAt(shortcut.folder);
  } else {
    openTerminalWithCommand(shortcut.command);
  }
}

export function DesktopIconGrid() {
  const trashedIds = useFilesStore((state) => state.trashedIds);
  const destroyedIds = useFilesStore((state) => state.destroyedIds);
  const moveToTrash = useFilesStore((state) => state.moveToTrash);
  const fsState = { trashedIds, destroyedIds };

  const shortcuts = SHORTCUTS.filter((shortcut) => !isFsItemGone(shortcut.id, fsState));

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
                ? { backgroundColor: accentRgba(0.3), outline: `1px solid ${accentRgba(0.7)}` }
                : undefined
            }
          >
            <AppIcon id={shortcut.icon} className="h-10 w-10" />
            <span className="text-center leading-tight break-words">{shortcut.label}</span>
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
