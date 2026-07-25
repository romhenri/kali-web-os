import type { AppId } from "@/lib/window-manager/types";
import type { IconId } from "@/lib/icons/registry";

/** The real Kali Application Launcher categories (see SPEC.md). */
export const KALI_CATEGORIES = [
  "Information Gathering",
  "Vulnerability Analysis",
  "Web Application Analysis",
  "Password Attacks",
  "Wireless Attacks",
  "Reverse Engineering",
  "Exploitation Tools",
  "Sniffing & Spoofing",
  "Post Exploitation",
  "Forensics",
  "Reporting Tools",
  "Social Engineering Tools",
] as const;

export type KaliCategory = (typeof KALI_CATEGORIES)[number];

export interface AppDefinition {
  id: AppId;
  title: string;
  icon: IconId;
  category: KaliCategory;
  /** Apps with no real relation to cybersecurity (a browser, a media player, ...) — surfaced in the Launcher's "Common" tab alongside their pentest-phase category. */
  common?: boolean;
}

/**
 * The single place a new app gets registered into the menu/taskbar. Tickets
 * 06-12 add their entry here as each app is built; nothing else needs
 * touching to make a newly-registered app appear in the Launcher and be
 * addressable by the Taskbar.
 */
export const APP_DEFINITIONS: AppDefinition[] = [
  {
    id: "terminal",
    title: "Konsole",
    icon: "terminal",
    category: "Information Gathering",
  },
  {
    id: "kate",
    title: "Kate",
    icon: "kate",
    category: "Reporting Tools",
  },
  {
    id: "leafpad",
    title: "Leafpad",
    icon: "leafpad",
    category: "Reporting Tools",
  },
  {
    id: "dolphin",
    title: "Dolphin",
    icon: "dolphin",
    category: "Forensics",
  },
  {
    id: "firefox",
    title: "Firefox ESR",
    icon: "firefox",
    category: "Web Application Analysis",
    common: true,
  },
  {
    id: "wireshark",
    title: "Wireshark",
    icon: "wireshark",
    category: "Sniffing & Spoofing",
  },
  {
    id: "metasploit",
    title: "Metasploit",
    icon: "metasploit",
    category: "Exploitation Tools",
  },
  {
    id: "sqlmap",
    title: "sqlmap",
    icon: "sqlmap",
    category: "Vulnerability Analysis",
  },
  {
    id: "john",
    title: "John the Ripper",
    icon: "john",
    category: "Password Attacks",
  },
  {
    id: "calculator",
    title: "KCalc",
    icon: "calculator",
    category: "Reporting Tools",
    common: true,
  },
  {
    id: "calendar",
    title: "Calendar",
    icon: "calendar",
    category: "Reporting Tools",
    common: true,
  },
  {
    id: "settings",
    title: "System Settings",
    icon: "settings",
    category: "Post Exploitation",
  },
];

export function getAppDefinition(id: AppId): AppDefinition | undefined {
  return APP_DEFINITIONS.find((app) => app.id === id);
}

export function getAppDefinitionsByCategory(category: KaliCategory): AppDefinition[] {
  return APP_DEFINITIONS.filter((app) => app.category === category);
}

export function getCommonAppDefinitions(): AppDefinition[] {
  return APP_DEFINITIONS.filter((app) => app.common);
}

export function filterAppDefinitions(query: string): AppDefinition[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return APP_DEFINITIONS;
  return APP_DEFINITIONS.filter((app) => app.title.toLowerCase().includes(normalized));
}
