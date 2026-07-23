import type { SiteContent } from "@/lib/content/types";
import { KALI_BANNER_LINES } from "./kali-banner";

export interface CommandResult {
  output: string[];
  clear?: boolean;
  /**
   * Signals that the visitor asked for the file-system factory reset (the
   * escape hatch after trashing/destroying desktop icons and Dolphin files).
   * The Terminal component performs the actual store reset — this module
   * stays a pure command → result mapping.
   */
  resetFiles?: boolean;
}

const HELP_TEXT = [
  "Available commands:",
  "  whoami           - print the current user",
  "  cat about.txt    - print the site owner's bio",
  "  ls projects/     - list projects",
  "  cat resume.txt   - print the resume",
  "  cat kali.txt     - print the Kali banner",
  "  clear            - clear the terminal",
  "  help             - show this message",
  "  sudo timeshift --restore",
  "                   - restore deleted files and desktop icons",
];

const TIMESHIFT_OUTPUT = [
  "Distribution: Kali GNU/Linux Rolling",
  "Mounted '/dev/sda1' at '/mnt/timeshift/backup'",
  "Restoring snapshot 'factory-default'...",
  "Syncing files with rsync... done.",
  "Firing post-restore triggers... done.",
  "All deleted files and desktop icons have been restored.",
];

/**
 * The Terminal app's fixed command set (see SPEC.md — no shell parsing,
 * no virtual filesystem, just these exact strings). Kept separate from the
 * Terminal component so the command → output mapping is independently
 * testable without rendering anything.
 */
export function runTerminalCommand(rawInput: string, content: SiteContent): CommandResult {
  const command = rawInput.trim();

  if (command === "") return { output: [] };
  if (command === "whoami") return { output: ["root"] };
  if (command === "cat about.txt") return { output: content.about.body.split("\n") };
  if (command === "cat resume.txt") return { output: content.resume.body.split("\n") };
  if (command === "cat kali.txt") return { output: KALI_BANNER_LINES };
  if (command === "ls projects/") {
    return { output: [content.projects.map((project) => `${project.slug}.md`).join("  ")] };
  }
  if (command === "clear") return { output: [], clear: true };
  if (command === "help") return { output: HELP_TEXT };
  if (command === "sudo timeshift --restore") {
    return { output: TIMESHIFT_OUTPUT, resetFiles: true };
  }

  return { output: [`bash: ${command}: command not found`] };
}
