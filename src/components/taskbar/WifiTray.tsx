"use client";

import { Wifi } from "lucide-react";
import { ClickOutsideBackdrop } from "@/components/ClickOutsideBackdrop";
import { accentRgba } from "@/lib/settings/accents";
import { useTrayMenuStore } from "@/lib/taskbar/tray-menu-store";
import { TRAY_ICON_BUTTON_CLASS } from "./trayStyles";

export function WifiTray() {
  const open = useTrayMenuStore((state) => state.openMenu === "wifi");
  const toggleMenu = useTrayMenuStore((state) => state.toggleMenu);
  const closeMenu = useTrayMenuStore((state) => state.closeMenu);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => toggleMenu("wifi")}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Network status"
        title="Network status"
        className={TRAY_ICON_BUTTON_CLASS}
      >
        <Wifi className="h-4 w-4" />
      </button>

      {open && (
        <>
          <ClickOutsideBackdrop label="Close network status" onClose={() => closeMenu("wifi")} />
          <div
            role="menu"
            className="absolute bottom-full right-0 z-50 mb-2 w-48 rounded border border-black/30 bg-[#292c37] p-3 text-xs text-cyan-100 shadow-xl"
          >
            <p className="mb-1 text-[10px] tracking-wide text-cyan-100/40 uppercase">Network</p>
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4" style={{ color: accentRgba(1) }} />
              <div>
                <p className="font-medium">Connected</p>
                <p className="text-cyan-100/50">Signal: Good</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
