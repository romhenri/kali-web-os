"use client";

import { Volume, Volume1, Volume2, VolumeX } from "lucide-react";
import { ClickOutsideBackdrop } from "@/components/ClickOutsideBackdrop";
import { accentRgba } from "@/lib/settings/accents";
import { useSettingsStore } from "@/lib/settings/store";
import { useTrayMenuStore } from "@/lib/taskbar/tray-menu-store";
import { TRAY_ICON_BUTTON_CLASS } from "./trayStyles";

function VolumeIcon({ volume, className }: { volume: number; className?: string }) {
  if (volume === 0) return <VolumeX className={className} />;
  if (volume < 33) return <Volume className={className} />;
  if (volume < 67) return <Volume1 className={className} />;
  return <Volume2 className={className} />;
}

export function VolumeTray() {
  const open = useTrayMenuStore((state) => state.openMenu === "volume");
  const toggleMenu = useTrayMenuStore((state) => state.toggleMenu);
  const closeMenu = useTrayMenuStore((state) => state.closeMenu);
  const volume = useSettingsStore((state) => state.volume);
  const setVolume = useSettingsStore((state) => state.setVolume);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => toggleMenu("volume")}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Volume"
        title="Volume"
        className={TRAY_ICON_BUTTON_CLASS}
      >
        <VolumeIcon volume={volume} className="h-4 w-4" />
      </button>

      {open && (
        <>
          <ClickOutsideBackdrop label="Close Volume" onClose={() => closeMenu("volume")} />
          <div
            role="menu"
            className="absolute bottom-full right-0 z-50 mb-2 w-48 rounded border border-black/30 bg-[#292c37] p-3 shadow-xl"
          >
            <p className="mb-2 text-[10px] tracking-wide text-cyan-100/40 uppercase">Volume</p>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                aria-label="Volume level"
                className="h-1 w-full cursor-pointer"
                style={{ accentColor: accentRgba(1) }}
              />
              <span className="w-8 text-right text-xs tabular-nums text-cyan-100">{volume}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
