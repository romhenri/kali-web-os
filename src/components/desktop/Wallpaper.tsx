"use client";

import { accentRgba } from "@/lib/settings/accents";
import { useSettingsStore } from "@/lib/settings/store";
import { WALLPAPERS } from "@/lib/settings/wallpapers";

export function Wallpaper() {
  const wallpaper = useSettingsStore((state) => state.wallpaper);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10"
      style={{
        backgroundColor: "#0d1117",
        backgroundImage:
          `radial-gradient(circle at 20% 15%, ${accentRgba(0.08)}, transparent 45%), ` +
          `radial-gradient(circle at 80% 85%, ${accentRgba(0.1)}, transparent 45%), ` +
          `${WALLPAPERS[wallpaper].gradient}`,
      }}
    />
  );
}
