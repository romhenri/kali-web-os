import type { ComponentType, SVGProps } from "react";
import type { AppId } from "@/lib/window-manager/types";
import { DolphinIcon } from "@/components/icons/DolphinIcon";
import { DragonIcon } from "@/components/icons/DragonIcon";
import { FirefoxIcon } from "@/components/icons/FirefoxIcon";
import { KateIcon } from "@/components/icons/KateIcon";
import { MetasploitIcon } from "@/components/icons/MetasploitIcon";
import { PlaceholderIcon } from "@/components/icons/PlaceholderIcon";
import { SettingsIcon } from "@/components/icons/SettingsIcon";
import { TerminalIcon } from "@/components/icons/TerminalIcon";
import { WiresharkIcon } from "@/components/icons/WiresharkIcon";

export type DesktopIconId = "home" | "trash" | "documents";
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
 * see public/icons/vibrancy-kali-dark/NOTICE.md for attribution. Every app
 * and the launcher's dragon accent are original generated glyphs, since no
 * GPL/LGPL-licensed source for those specific marks was available.
 */
const ICON_REGISTRY: Record<IconId, IconEntry> = {
  home: { kind: "asset", src: "/icons/vibrancy-kali-dark/folder-home.svg", alt: "Home" },
  documents: {
    kind: "asset",
    src: "/icons/vibrancy-kali-dark/folder-documents.svg",
    alt: "Documents",
  },
  trash: { kind: "asset", src: "/icons/vibrancy-kali-dark/user-trash.svg", alt: "Trash" },
  launcher: { kind: "generated", Component: DragonIcon },
  placeholder: { kind: "generated", Component: PlaceholderIcon },
  terminal: { kind: "generated", Component: TerminalIcon },
  firefox: { kind: "generated", Component: FirefoxIcon },
  dolphin: { kind: "generated", Component: DolphinIcon },
  wireshark: { kind: "generated", Component: WiresharkIcon },
  metasploit: { kind: "generated", Component: MetasploitIcon },
  kate: { kind: "generated", Component: KateIcon },
  settings: { kind: "generated", Component: SettingsIcon },
};

export function resolveIcon(id: IconId): IconEntry {
  return ICON_REGISTRY[id];
}
