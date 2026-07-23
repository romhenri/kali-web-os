export const ACCENT_COLORS = ["cyan", "violet", "green", "amber"] as const;
export type AccentColor = (typeof ACCENT_COLORS)[number];

export interface AccentDefinition {
  label: string;
  hex: string;
  /** Same color as `hex`, as "r, g, b" so CSS can do `rgba(var(--accent-rgb), <alpha>)`. */
  rgb: string;
}

export const ACCENTS: Record<AccentColor, AccentDefinition> = {
  cyan: { label: "Cyan", hex: "#22d3ee", rgb: "34, 211, 238" },
  violet: { label: "Violet", hex: "#a78bfa", rgb: "167, 139, 250" },
  green: { label: "Green", hex: "#4ade80", rgb: "74, 222, 128" },
  amber: { label: "Amber", hex: "#fbbf24", rgb: "251, 191, 36" },
};

const DEFAULT_ACCENT_RGB = ACCENTS.cyan.rgb;

/**
 * The one place the "accent-aware CSS color" idiom is built, instead of each
 * consumer (Window, Taskbar, Wallpaper, ...) re-typing the same
 * `rgba(var(--accent-rgb, <fallback>), <alpha>)` string with its own copy of
 * the cyan fallback.
 */
export function accentRgba(alpha: number): string {
  return `rgba(var(--accent-rgb, ${DEFAULT_ACCENT_RGB}), ${alpha})`;
}
