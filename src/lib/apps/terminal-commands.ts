import type { SiteContent } from "@/lib/content/types";

export interface CommandResult {
  output: string[];
  clear?: boolean;
}

const HELP_TEXT = [
  "Available commands:",
  "  whoami           - print the current user",
  "  cat about.txt    - print the site owner's bio",
  "  ls projects/     - list projects",
  "  cat resume.txt   - print the resume",
  "  clear            - clear the terminal",
  "  help             - show this message",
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
  if (command === "ls projects/") {
    return { output: [content.projects.map((project) => `${project.slug}.md`).join("  ")] };
  }
  if (command === "clear") return { output: [], clear: true };
  if (command === "help") return { output: HELP_TEXT };

  return { output: [`bash: ${command}: command not found`] };
}
