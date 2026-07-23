"use client";

import { createPortal } from "react-dom";

export interface ContextMenuEntry {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

interface SelectionContextMenuProps {
  x: number;
  y: number;
  entries: ContextMenuEntry[];
  onClose: () => void;
}

/**
 * The Breeze-style right-click menu for icon surfaces. Portaled to <body>
 * for the same containing-block reason as ClickOutsideBackdrop, but with its
 * own backdrop instead of reusing that component: this menu must sit above
 * open windows and the taskbar (z-[1000]), while the shared backdrop's z-40
 * is calibrated for taskbar popovers.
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
      <div
        className="fixed z-[1100] min-w-44 rounded border border-black/40 bg-[#292c37] py-1 text-xs text-cyan-50 shadow-2xl"
        style={{ left: x, top: y }}
        role="menu"
      >
        {entries.map((entry) => (
          <button
            key={entry.label}
            type="button"
            role="menuitem"
            disabled={entry.disabled}
            onClick={() => {
              onClose();
              entry.onSelect();
            }}
            className="block w-full px-3 py-1.5 text-left hover:bg-white/10 disabled:text-cyan-100/30 disabled:hover:bg-transparent"
          >
            {entry.label}
          </button>
        ))}
      </div>
    </>,
    document.body,
  );
}
