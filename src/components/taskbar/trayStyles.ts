/**
 * Shared sizing for every system-tray item (icon buttons and the decorative
 * Wi-Fi glyph) so they all sit in an identical flex box — SVGs default to
 * baseline vertical-align, which otherwise makes some icons drift lower than
 * others depending on the surrounding element (button vs. span).
 */
export const TRAY_ICON_BOX_CLASS = "flex h-6 w-6 items-center justify-center";
export const TRAY_ICON_BUTTON_CLASS = `${TRAY_ICON_BOX_CLASS} rounded hover:bg-white/10`;
