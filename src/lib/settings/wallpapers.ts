export const WALLPAPER_IDS = ["kali-dark", "cyan-grid", "deep-violet"] as const;
export type WallpaperId = (typeof WALLPAPER_IDS)[number];

export interface WallpaperDefinition {
  label: string;
  /** The base (non-accent) gradient layer; the accent-tinted glow is layered on top in Wallpaper.tsx. */
  gradient: string;
}

export const WALLPAPERS: Record<WallpaperId, WallpaperDefinition> = {
  "kali-dark": {
    label: "Kali Dark",
    gradient: "linear-gradient(135deg, #0d1117 0%, #14162a 45%, #1a1a2e 100%)",
  },
  "cyan-grid": {
    label: "Cyan Grid",
    gradient:
      "repeating-linear-gradient(0deg, rgba(34,211,238,0.05) 0px, rgba(34,211,238,0.05) 1px, transparent 1px, transparent 32px), " +
      "repeating-linear-gradient(90deg, rgba(34,211,238,0.05) 0px, rgba(34,211,238,0.05) 1px, transparent 1px, transparent 32px), " +
      "linear-gradient(135deg, #05070a 0%, #0d1117 100%)",
  },
  "deep-violet": {
    label: "Deep Violet",
    gradient: "linear-gradient(160deg, #0d0a17 0%, #1a1230 55%, #241542 100%)",
  },
};
