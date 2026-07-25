import type { SiteContent } from "@/lib/content/types";
import { resolveTextFile } from "./text-files";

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
  "  cat romhenri.txt - print the romhenri banner",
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
 * just these exact strings), except `cat`: it's a real filename → content
 * lookup (see text-files.ts's resolveTextFile), so reading a new text file
 * never means adding a new command branch here. Kept separate from the
 * Terminal component so the command → output mapping is independently
 * testable without rendering anything.
 */
export function runTerminalCommand(rawInput: string, content: SiteContent): CommandResult {
  const command = rawInput.trim();

  if (command === "") return { output: [] };
  if (command === "whoami") return { output: ["root"] };
  if (command.startsWith("cat ")) {
    const filename = command.slice("cat ".length).trim();
    const fileLines = resolveTextFile(filename, content);
    return fileLines
      ? { output: fileLines }
      : { output: [`cat: ${filename}: No such file or directory`] };
  }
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
