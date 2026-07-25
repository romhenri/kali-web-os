import type { ComponentType, SVGProps } from "react";
import type { AppId } from "@/lib/window-manager/types";
import { PlaceholderIcon } from "@/components/icons/PlaceholderIcon";

export type DesktopIconId = "home" | "trash" | "documents" | "text-file";
export type IconId = AppId | DesktopIconId | "launcher";

export interface AssetIconEntry {
  kind: "asset";
  src: string;
  alt: string;
}

export interface GeneratedIconEntry {
  kind: "generated";
  Component: ComponentType<SVGProps<SVGSVGElement>>;
}

export type IconEntry = AssetIconEntry | GeneratedIconEntry;

/**
 * Desktop shortcut icons are the real Vibrancy-Kali-Dark (GPL-2.0+) SVGs —
 * see public/icons/vibrancy-kali-dark/NOTICE.md. The 7 app icons are the
 * real Flat-Remix-Blue-Dark (GPL-3.0+) app logos — see
 * public/icons/flat-remix-blue-dark/NOTICE.md for attribution and the
 * trademark note (these are real third-party marks, used with that
 * accepted). sqlmap and John the Ripper have no icons in that theme, so
 * their glyphs (sqlmap-logo.svg, john-logo.svg) are original,
 * project-owner-supplied marks drawn to match the Flat-Remix style. The launcher uses the real Kali dragon logo (src/app/icon.svg
 * — the same file used as the site favicon, supplied directly by the
 * project owner). Only the placeholder demo icon remains an original
 * generated glyph.
 */
const ICON_REGISTRY: Record<IconId, IconEntry> = {
  home: { kind: "asset", src: "/icons/vibrancy-kali-dark/folder-home.svg", alt: "Home" },
  documents: {
    kind: "asset",
    src: "/icons/vibrancy-kali-dark/folder-documents.svg",
    alt: "Documents",
  },
  trash: { kind: "asset", src: "/icons/vibrancy-kali-dark/user-trash.svg", alt: "Trash" },
  "text-file": {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/text-x-generic.svg",
    alt: "Text File",
  },
  launcher: { kind: "asset", src: "/icon.svg", alt: "Kali Linux" },
  placeholder: { kind: "generated", Component: PlaceholderIcon },
  terminal: { kind: "asset", src: "/icons/flat-remix-blue-dark/konsole.svg", alt: "Terminal" },
  firefox: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/firefox-esr.svg",
    alt: "Firefox ESR",
  },
  dolphin: { kind: "asset", src: "/icons/flat-remix-blue-dark/dolphin.svg", alt: "Dolphin" },
  wireshark: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/wireshark.svg",
    alt: "Wireshark",
  },
  metasploit: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/metasploit.svg",
    alt: "Metasploit",
  },
  sqlmap: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/sqlmap-logo.svg",
    alt: "sqlmap",
  },
  john: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/john-logo.svg",
    alt: "John the Ripper",
  },
  kate: { kind: "asset", src: "/icons/flat-remix-blue-dark/kate.svg", alt: "Kate" },
  leafpad: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/leafpad.svg",
    alt: "Leafpad",
  },
  calculator: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/accessories-calculator.svg",
    alt: "KCalc",
  },
  calendar: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/calendar.svg",
    alt: "Calendar",
  },
  settings: {
    kind: "asset",
    src: "/icons/flat-remix-blue-dark/systemsettings.svg",
    alt: "Settings",
  },
};

export function resolveIcon(id: IconId): IconEntry {
  return ICON_REGISTRY[id];
}
