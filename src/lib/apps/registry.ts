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
}

/**
 * The single place a new app gets registered into the menu/taskbar. Tickets
 * 06-12 add their entry here as each app is built; nothing else needs
 * touching to make a newly-registered app appear in the Launcher and be
 * addressable by the Taskbar.
 */
export const APP_DEFINITIONS: AppDefinition[] = [
  {
    id: "placeholder",
    title: "Placeholder Window",
    icon: "placeholder",
    category: "Information Gathering",
  },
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

export function filterAppDefinitions(query: string): AppDefinition[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return APP_DEFINITIONS;
  return APP_DEFINITIONS.filter((app) => app.title.toLowerCase().includes(normalized));
}
