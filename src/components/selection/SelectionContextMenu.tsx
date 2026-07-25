"use client";

import { useState } from "react";
import { createPortal } from "react-dom";

export interface ContextMenuEntry {
  label: string;
  /** Omitted for entries that only open a submenu. */
  onSelect?: () => void;
  disabled?: boolean;
  /** A nested menu (one level deep) — e.g. "Move to ▸" listing destinations. */
  submenu?: ContextMenuEntry[];
}

interface SelectionContextMenuProps {
  x: number;
  y: number;
  entries: ContextMenuEntry[];
  onClose: () => void;
}

/** The list of rows, reused for the root menu and for a submenu flyout. */
function MenuList({ entries, onClose }: { entries: ContextMenuEntry[]; onClose: () => void }) {
  const [openLabel, setOpenLabel] = useState<string | null>(null);

  return (
    <div
      className="min-w-44 rounded border border-black/40 bg-[#292c37] py-1 text-xs text-cyan-50 shadow-2xl"
      role="menu"
    >
      {entries.map((entry) => {
        const hasSubmenu = !!entry.submenu && entry.submenu.length > 0;
        return (
          <div
            key={entry.label}
            className="relative"
            onMouseEnter={() => setOpenLabel(hasSubmenu ? entry.label : null)}
          >
            <button
              type="button"
              role="menuitem"
              disabled={entry.disabled}
              onClick={() => {
                if (hasSubmenu) return;
                onClose();
                entry.onSelect?.();
              }}
              className="flex w-full items-center justify-between gap-4 px-3 py-1.5 text-left hover:bg-white/10 disabled:text-cyan-100/30 disabled:hover:bg-transparent"
            >
              <span className="truncate">{entry.label}</span>
              {hasSubmenu && <span aria-hidden="true">▸</span>}
            </button>
            {hasSubmenu && openLabel === entry.label && (
              <div className="absolute top-0 left-full z-[1] -mt-1 pl-0.5">
                <MenuList entries={entry.submenu!} onClose={onClose} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * The Breeze-style right-click menu for icon surfaces. Portaled to <body>
 * for the same containing-block reason as ClickOutsideBackdrop, but with its
 * own backdrop instead of reusing that component: this menu must sit above
 * open windows and the taskbar (z-[1000]), while the shared backdrop's z-40
 * is calibrated for taskbar popovers. Entries may carry a one-level `submenu`
 * (used by Dolphin's "Move to ▸").
 */
export function SelectionContextMenu({ x, y, entries, onClose }: SelectionContextMenuProps) {
  return createPortal(
    <>
      <button
        type="button"
        aria-label="Close context menu"
        onClick={onClose}
        onContextMenu={(event) => {
          event.preventDefault();
          onClose();
        }}
        className="fixed inset-0 z-[1090] cursor-default"
      />
      <div className="fixed z-[1100]" style={{ left: x, top: y }}>
        <MenuList entries={entries} onClose={onClose} />
      </div>
    </>,
    document.body,
  );
}
