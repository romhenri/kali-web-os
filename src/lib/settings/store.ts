import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createSsrSafeJSONStorage } from "@/lib/persistence/ssr-safe-storage";
import { type AccentColor } from "./accents";
import { type WallpaperId } from "./wallpapers";

export const SETTINGS_STORAGE_KEY = "kalei:settings";

export interface SettingsState {
  wallpaper: WallpaperId;
  accent: AccentColor;
  /** 0-100. Not wired to any real audio yet — a control surface for future sound effects. */
  volume: number;
  setWallpaper: (wallpaper: WallpaperId) => void;
  setAccent: (accent: AccentColor) => void;
  setVolume: (volume: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      wallpaper: "kali-strips",
      accent: "cyan",
      volume: 70,
      setWallpaper: (wallpaper) => set({ wallpaper }),
      setAccent: (accent) => set({ accent }),
      setVolume: (volume) => set({ volume: Math.min(100, Math.max(0, volume)) }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      storage: createSsrSafeJSONStorage<Pick<SettingsState, "wallpaper" | "accent" | "volume">>(),
      partialize: (state) => ({
        wallpaper: state.wallpaper,
        accent: state.accent,
        volume: state.volume,
      }),
      // See the window-manager store for why this is skipped and rehydrated
      // manually (SettingsHydration) instead of automatically.
      skipHydration: true,
    },
  ),
);
