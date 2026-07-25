"use client";

import { createPortal } from "react-dom";

interface ClickOutsideBackdropProps {
  label: string;
  onClose: () => void;
}

/**
 * Portaled to <body> rather than rendered inline: an ancestor with
 * `backdrop-blur` (the Taskbar) becomes a containing block for `fixed`
 * descendants (same rule as `filter`/`transform`), which would otherwise
 * confine a "click outside to close" overlay to that ancestor's own
 * bounding box instead of the full viewport. Shared by the Application
 * Launcher and every system-tray popover, all of which live inside the
 * blurred Taskbar.
 */
export function ClickOutsideBackdrop({ label, onClose }: ClickOutsideBackdropProps) {
  return createPortal(
    <button
      type="button"
      aria-label={label}
      onClick={onClose}
      className="fixed inset-0 z-40 cursor-default"
    />,
    document.body,
  );
}
