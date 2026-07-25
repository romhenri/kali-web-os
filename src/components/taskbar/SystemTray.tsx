"use client";

import { Settings } from "lucide-react";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import { ClipboardTray } from "./ClipboardTray";
import { TimeTray } from "./TimeTray";
import { TRAY_ICON_BUTTON_CLASS } from "./trayStyles";
import { VolumeTray } from "./VolumeTray";
import { WifiTray } from "./WifiTray";

export function SystemTray() {
  const openWindow = useWindowManagerStore((state) => state.openWindow);

  return (
    <div className="flex items-center gap-3 px-3 text-xs text-cyan-100/80">
      <ClipboardTray />
      <WifiTray />
      <VolumeTray />
      <TimeTray />
      <button
        type="button"
        onClick={() => openWindow("settings")}
        aria-label="Settings"
        title="Settings"
        className={TRAY_ICON_BUTTON_CLASS}
      >
        <Settings className="h-4 w-4" />
      </button>
    </div>
  );
}
