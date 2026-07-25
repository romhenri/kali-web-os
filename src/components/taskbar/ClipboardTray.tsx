"use client";

import { Clipboard } from "lucide-react";
import { ClickOutsideBackdrop } from "@/components/ClickOutsideBackdrop";
import { useClipboardStore } from "@/lib/clipboard/store";
import { useTrayMenuStore } from "@/lib/taskbar/tray-menu-store";
import { TRAY_ICON_BUTTON_CLASS } from "./trayStyles";

export function ClipboardTray() {
  const open = useTrayMenuStore((state) => state.openMenu === "clipboard");
  const toggleMenu = useTrayMenuStore((state) => state.toggleMenu);
  const closeMenu = useTrayMenuStore((state) => state.closeMenu);
  const items = useClipboardStore((state) => state.items);

  function copyAgain(text: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    closeMenu("clipboard");
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => toggleMenu("clipboard")}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Clipboard"
        title="Clipboard"
        className={TRAY_ICON_BUTTON_CLASS}
      >
        <Clipboard className="h-4 w-4" />
      </button>

      {open && (
        <>
          <ClickOutsideBackdrop label="Close Clipboard" onClose={() => closeMenu("clipboard")} />
          <div
            role="menu"
            className="absolute bottom-full right-0 z-50 mb-2 w-56 rounded border border-black/30 bg-[#292c37] p-2 text-xs text-cyan-100 shadow-xl"
          >
            <p className="mb-1 px-1 text-[10px] tracking-wide text-cyan-100/40 uppercase">
              Clipboard
            </p>
            {items.length === 0 ? (
              <p className="px-1 py-2 text-center text-cyan-100/40">
                Nothing copied yet this session.
              </p>
            ) : (
              items.map((item, index) => (
                <button
                  key={`${index}-${item}`}
                  type="button"
                  onClick={() => copyAgain(item)}
                  title={item}
                  className="block w-full truncate rounded px-2 py-1.5 text-left hover:bg-white/10"
                >
                  {item}
                </button>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
