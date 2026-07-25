import type { SiteContent } from "@/lib/content/types";
import type { AppId } from "@/lib/window-manager/types";
import type { KateFileRef } from "./kate-store";
import { ACCENT_COLORS, ACCENTS, type AccentColor } from "@/lib/settings/accents";
import { WALLPAPER_IDS, WALLPAPERS, type WallpaperId } from "@/lib/settings/wallpapers";
import { APP_DEFINITIONS, getAppDefinition } from "./registry";
import { DOLPHIN_FOLDER_TREE, listDolphinFiles, type DolphinFolder } from "./dolphin-files";
import { listHomeItems } from "./home-items";
import { resolveKateFileRef } from "./kate-file";
import { resolveTextFile } from "./text-files";

/**
 * A side effect a command asks the host (TerminalApp) to perform. The engine
 * stays a pure `command -> result` mapping: it never touches a store or the DOM
 * itself, it only *describes* what should happen, and `applyCommandEffect` in
 * TerminalApp is the single place those descriptions are dispatched to the real
 * stores. Adding a side-effecting command means adding one member here and one
 * `case` there — not a new boolean flag threaded through two call sites.
 */
export type CommandEffect =
  | { kind: "clear-screen" }
  | { kind: "reset-files" }
  | { kind: "open-app"; appId: AppId }
  | { kind: "close-app"; appId: AppId }
  | { kind: "open-kate"; file: KateFileRef }
  | { kind: "set-accent"; accent: AccentColor }
  | { kind: "set-wallpaper"; wallpaper: WallpaperId };

export interface CommandResult {
  output: string[];
  /** The one side effect this command asks the host to perform, if any. */
  effect?: CommandEffect;
}

/**
 * Live desktop state a command may read, passed in rather than imported so the
 * engine stays pure and testable (a test constructs a fixture; production reads
 * the real stores in TerminalApp). New read-commands add a field here; the
 * files/trash snapshot is intentionally left out for the filesystem commands
 * (`ls`/`rm`/`cd`) to add.
 */
export interface CommandContext {
  content: SiteContent;
  /** The current time — injected so `date` is deterministic under test. */
  now: Date;
  /** How many app windows are currently open (for `neofetch`). */
  openWindowCount: number;
  accent: AccentColor;
  wallpaper: WallpaperId;
}

const HELP_TEXT = [
  "Available commands:",
  "  whoami           - print the current user",
  "  cat <file>       - print a text file",
  "  ls [folder]      - list a folder (~, documents, projects, ...)",
  "  open <app>       - open (or focus) an app window",
  "  close <app>      - close an app window",
  "  code <file>      - open a file in Kate",
  "  theme <what>     - change accent/wallpaper (run `theme` for options)",
  "  neofetch         - show system info",
  "  date             - print the current date and time",
  "  echo <text>      - print text",
  "  pwd              - print the working directory",
  "  cowsay <text>    - a cow says something",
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

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** `date`'s output, in UTC so it doesn't depend on the runner's timezone. */
function formatDate(now: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  const time = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
  return `${WEEKDAYS[now.getUTCDay()]} ${MONTHS[now.getUTCMonth()]} ${pad(now.getUTCDate())} ${time} UTC ${now.getUTCFullYear()}`;
}

/**
 * Resolve an `ls` path to a folder in the simulated tree, or null if there is
 * no such folder. Bare `ls`, `ls ~`, `ls .`, `ls home` all mean Home. Without a
 * working directory (`cd` isn't implemented yet), a folder is matched by name
 * anywhere in the tree — so `ls projects/` works without first entering
 * Documents — using the final path segment.
 */
function resolveFolder(pathArg: string): DolphinFolder | null {
  const segments = pathArg
    .split("/")
    .map((segment) => segment.trim().toLowerCase())
    .filter((segment) => segment !== "" && segment !== "~" && segment !== "." && segment !== "home");

  if (segments.length === 0) return "root";

  const target = segments[segments.length - 1];
  const folders = Object.keys(DOLPHIN_FOLDER_TREE) as DolphinFolder[];
  return folders.find((folder) => folder === target) ?? null;
}

/** A folder's entries: its subfolders (name + `/`) followed by its files. */
function listFolder(folder: DolphinFolder, content: SiteContent): string[] {
  const subfolders = DOLPHIN_FOLDER_TREE[folder].subfolders.map((sub) => `${sub}/`);
  // Home's files (and the kali.konsole launcher) live in home-items, the one
  // list the desktop and Dolphin's Home view both render; everything else comes
  // from the content-derived Dolphin listing.
  const files =
    folder === "root"
      ? listHomeItems().map((item) => item.name)
      : listDolphinFiles(content)[folder].map((file) => file.name);
  return [...subfolders, ...files];
}

/** Resolve an app name (its id or its lowercased title) to an AppId, or null. */
function resolveApp(name: string): AppId | null {
  const normalized = name.trim().toLowerCase();
  const definition = APP_DEFINITIONS.find(
    (app) => app.id === normalized || app.title.toLowerCase() === normalized,
  );
  return definition ? definition.id : null;
}

/** `open`/`close`: resolve the named app, then open/close its window. */
function appWindowCommand(name: string, action: "open" | "close"): CommandResult {
  const appId = resolveApp(name);
  if (!appId) return { output: [`${action}: ${name}: no such application`] };

  const { title } = getAppDefinition(appId)!;
  return action === "open"
    ? { output: [`Opening ${title}...`], effect: { kind: "open-app", appId } }
    : { output: [`Closing ${title}...`], effect: { kind: "close-app", appId } };
}

/** The classic cowsay speech bubble sized to the text, plus the cow. */
function cowsay(text: string): string[] {
  const width = text.length + 2;
  return [
    ` ${"_".repeat(width)}`,
    `< ${text} >`,
    ` ${"-".repeat(width)}`,
    "        \\   ^__^",
    "         \\  (oo)\\_______",
    "            (__)\\       )\\/\\",
    "                ||----w |",
    "                ||     ||",
  ];
}

function neofetch(ctx: CommandContext): string[] {
  const logo = [
    "      ..............",
    "  ..,;:cc,,,,,,,,,;;.",
    ".c;cccccccc,'.  '.',.",
    "'ccccccc;.  ..,,;;,'.",
    " .ccc;.  .;cccccccc;.",
    "  ..  .,cccccccc;'.",
    "     .;ccccc;'..",
  ];
  const info = [
    "root@kali",
    "---------",
    "OS: Kali GNU/Linux Rolling",
    "Host: kalei-desktop (browser)",
    "Kernel: kalei-web",
    "Shell: kalei-sh",
    "DE: KDE Plasma (simulated)",
    "WM: kalei-wm",
    `Windows: ${ctx.openWindowCount} open`,
    `Accent: ${ACCENTS[ctx.accent].label}`,
    `Wallpaper: ${WALLPAPERS[ctx.wallpaper].label}`,
    `Projects: ${ctx.content.projects.length}`,
    `Experience: ${ctx.content.experience.length}`,
  ];

  // Join logo and info side by side, padding the (fixed-width) logo column so
  // the info block lines up whether or not the logo has as many rows.
  const rows = Math.max(logo.length, info.length);
  const logoWidth = Math.max(...logo.map((line) => line.length));
  return Array.from({ length: rows }, (_, index) => {
    const left = (logo[index] ?? "").padEnd(logoWidth);
    const right = info[index] ?? "";
    return `${left}   ${right}`.trimEnd();
  });
}

/**
 * The Terminal app's command set (see SHELL.md). A pure `command -> result`
 * mapping — reads come from `ctx`, side effects are returned as an `effect` for
 * the host to perform, never done here. `cat`/`code` resolve real filenames to
 * content/refs (text-files.ts, kate-file.ts) rather than matching one hardcoded
 * string per file. Kept separate from the Terminal component so the mapping is
 * testable without rendering anything.
 */
export function runTerminalCommand(rawInput: string, ctx: CommandContext): CommandResult {
  const command = rawInput.trim();
  const { content } = ctx;

  if (command === "") return { output: [] };
  if (command === "whoami") return { output: ["root"] };

  if (command.startsWith("cat ")) {
    const filename = command.slice("cat ".length).trim();
    const fileLines = resolveTextFile(filename, content);
    return fileLines
      ? { output: fileLines }
      : { output: [`cat: ${filename}: No such file or directory`] };
  }

  if (command === "ls" || command.startsWith("ls ")) {
    const pathArg = command === "ls" ? "" : command.slice("ls ".length).trim();
    const folder = resolveFolder(pathArg);
    if (!folder) {
      return { output: [`ls: cannot access '${pathArg}': No such file or directory`] };
    }
    const entries = listFolder(folder, content);
    return { output: entries.length > 0 ? [entries.join("  ")] : [] };
  }

  if (command === "open" || command === "close") {
    return { output: [`usage: ${command} <app>`] };
  }
  if (command.startsWith("open ")) {
    return appWindowCommand(command.slice("open ".length).trim(), "open");
  }
  if (command.startsWith("close ")) {
    return appWindowCommand(command.slice("close ".length).trim(), "close");
  }

  if (command.startsWith("code ")) {
    const filename = command.slice("code ".length).trim();
    const file = resolveKateFileRef(filename, content);
    return file
      ? { output: [`Opening ${filename} in Kate...`], effect: { kind: "open-kate", file } }
      : { output: [`code: ${filename}: No such file or directory`] };
  }

  if (command === "theme") {
    return {
      output: [
        "usage: theme accent <color> | theme wallpaper <id>",
        `  accents:    ${ACCENT_COLORS.join(", ")}`,
        `  wallpapers: ${WALLPAPER_IDS.join(", ")}`,
        `  current:    accent=${ctx.accent}, wallpaper=${ctx.wallpaper}`,
      ],
    };
  }
  if (command.startsWith("theme accent ")) {
    const value = command.slice("theme accent ".length).trim();
    return (ACCENT_COLORS as readonly string[]).includes(value)
      ? {
          output: [`Accent set to ${ACCENTS[value as AccentColor].label}.`],
          effect: { kind: "set-accent", accent: value as AccentColor },
        }
      : { output: [`theme: '${value}' is not a valid accent (${ACCENT_COLORS.join(", ")})`] };
  }
  if (command.startsWith("theme wallpaper ")) {
    const value = command.slice("theme wallpaper ".length).trim();
    return (WALLPAPER_IDS as readonly string[]).includes(value)
      ? {
          output: [`Wallpaper set to ${WALLPAPERS[value as WallpaperId].label}.`],
          effect: { kind: "set-wallpaper", wallpaper: value as WallpaperId },
        }
      : { output: [`theme: '${value}' is not a valid wallpaper (${WALLPAPER_IDS.join(", ")})`] };
  }

  if (command === "neofetch") return { output: neofetch(ctx) };
  if (command === "date") return { output: [formatDate(ctx.now)] };

  if (command === "echo") return { output: [""] };
  if (command.startsWith("echo ")) return { output: [command.slice("echo ".length)] };

  if (command === "pwd") return { output: ["/root"] };

  if (command === "cowsay") return { output: cowsay("") };
  if (command.startsWith("cowsay ")) return { output: cowsay(command.slice("cowsay ".length)) };

  if (command === "clear") return { output: [], effect: { kind: "clear-screen" } };
  if (command === "help") return { output: HELP_TEXT };
  if (command === "sudo timeshift --restore") {
    return { output: TIMESHIFT_OUTPUT, effect: { kind: "reset-files" } };
  }

  return { output: [`bash: ${command}: command not found`] };
}
