"use client";

import { AppIcon } from "@/components/icons";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import type { IconId } from "@/lib/icons/registry";
import type { AppId } from "@/lib/window-manager/types";

interface DesktopShortcut {
  id: IconId;
  label: string;
  opens: AppId;
}

// Home/Documents open Dolphin (ticket 08); Trash has no dedicated app of its
// own, so it stays wired to the ticket-01 placeholder window.
const SHORTCUTS: DesktopShortcut[] = [
  { id: "home", label: "Home", opens: "dolphin" },
  { id: "documents", label: "Documents", opens: "dolphin" },
  { id: "trash", label: "Trash", opens: "placeholder" },
];

export function DesktopIconGrid() {
  const openWindow = useWindowManagerStore((state) => state.openWindow);

  return (
    <div className="absolute top-4 left-4 z-0 grid grid-cols-1 gap-4">
      {SHORTCUTS.map((shortcut) => (
        <button
          key={shortcut.id}
          type="button"
          onClick={() => openWindow(shortcut.opens)}
          className="flex w-20 flex-col items-center gap-1 rounded p-1 text-xs text-cyan-100 hover:bg-white/10 focus:bg-white/10 focus:outline-none"
        >
          <AppIcon id={shortcut.id} className="h-10 w-10" />
          <span className="text-center leading-tight break-words">{shortcut.label}</span>
        </button>
      ))}
    </div>
  );
}
