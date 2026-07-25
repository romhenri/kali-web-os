# Shell Engine

The shell engine is the command → result mapping that powers the **Konsole
(Terminal)** app. It lives in `src/lib/apps/` and is intentionally decoupled
from the app's UI so the same engine can back **future apps** that need a shell
prompt (e.g. an interactive Metasploit / sqlmap / John the Ripper console, or
any new terminal-style app). Today Konsole is the only consumer.

## Where it lives

| Piece | File | Role |
|---|---|---|
| Command mapping | `src/lib/apps/terminal-commands.ts` | Pure `runTerminalCommand(input, ctx) → CommandResult`; no rendering, no store access, no shell parsing (exact-verb match + `cat`/`code` filename lookup) |
| File lookup | `src/lib/apps/text-files.ts` | `resolveTextFile(name, content)` backs `cat` — real filename → content, so a new readable file is not a new command branch |
| Kate file resolver | `src/lib/apps/kate-file.ts` | `resolveKateFileRef(name, content)` backs `code` — filename → `KateFileRef` (the inverse of `resolveKateFile`) |
| Session state | `src/lib/apps/terminal-store.ts` | Queued command + the session command history |
| History recall | `src/lib/apps/terminal-history.ts` | Pure `pushHistory`/`historyUp`/`historyDown` behind up/down-arrow recall |
| UI + effect dispatch | `src/components/apps/TerminalApp.tsx` | Renders the prompt, builds the `CommandContext` from live stores, and `applyCommandEffect` dispatches a command's effect to the real stores |
| Tests | `src/lib/apps/terminal-commands.test.ts` | Command → result coverage, no rendering required |

## Architecture

The engine is a **pure** `command → CommandResult` mapping. It never touches a
store or the DOM:

- **Reads** come in via a `CommandContext` — `{ content, now, openWindowCount,
  accent, wallpaper }` — snapshotted from the live stores by `TerminalApp` at
  call time (and a fixture in tests, so read-commands are deterministic). New
  read-commands add a field here.
- **Writes** go out as an optional `CommandResult.effect` — a discriminated
  union describing *what* should happen (`clear-screen`, `reset-files`,
  `open-app`, `close-app`, `open-kate`, `set-accent`, `set-wallpaper`).
  `applyCommandEffect` in `TerminalApp` is the single place effects are
  dispatched to stores. Adding a side-effecting command = one union member +
  one `case`, not a new boolean threaded through the call sites.

## History recall

The Terminal keeps a session command history in `terminal-store` and recalls it
with the up/down arrows: **↑** walks toward older commands, **↓** toward newer,
and stepping past the newest restores the half-typed line you left. Blank lines
and immediate duplicates aren't recorded; history is in-memory (a page reload
starts fresh, like a new terminal). The navigation is the pure
`historyUp`/`historyDown`/`pushHistory` in `terminal-history.ts`.

## Commands

| Command | Behavior | Reads | Effect |
|---|---|---|---|
| `whoami` | Prints `root` | — | — |
| `cat <file>` | Prints a text file (`about.txt`, `resume.txt`, `kali.txt`, `romhenri.txt`); unknown → `cat: <file>: No such file or directory` | content | — |
| `ls [folder]` | Lists any folder in the tree — subfolders (`name/`) then files. Bare `ls`/`ls ~`/`ls .` = Home; folders resolve by name (`ls projects`, `ls documents`, `ls trash`), so no `cd` is needed. Unknown → `ls: cannot access '<path>': No such file or directory` | content | — |
| `open <app>` | Opens/focuses an app window; resolves by app id or title (case-insensitive); unknown → `open: <name>: no such application` | — | `open-app` |
| `close <app>` | Closes an app window | — | `close-app` |
| `code <file>` | Opens a file in Kate (about/resume, `projects/<slug>.md`, `experience/<slug>.md`, text files); unknown → `code: <file>: No such file or directory` | content | `open-kate` |
| `theme` | Lists accents, wallpapers, and current values | accent, wallpaper | — |
| `theme accent <color>` | Sets the accent live + persisted; invalid → error listing options | — | `set-accent` |
| `theme wallpaper <id>` | Sets the wallpaper live + persisted; invalid → error listing options | — | `set-wallpaper` |
| `neofetch` | System readout with live stats (open windows, accent, wallpaper, project/experience counts) | all | — |
| `date` | Current date/time in UTC (`Sat Jul 25 14:03:11 UTC 2026`) | now | — |
| `echo <text>` | Prints the argument text | — | — |
| `pwd` | Prints `/root` | — | — |
| `cowsay <text>` | The classic ASCII cow speech bubble, sized to the text | — | — |
| `clear` | Clears the terminal | — | `clear-screen` |
| `help` | Prints the available-commands list | — | — |
| `sudo timeshift --restore` | Factory-resets trashed/destroyed desktop icons and Dolphin files | — | `reset-files` |
| _anything else_ | `bash: <command>: command not found` | — | — |

_`ls` lists the **baseline** folder tree (`dolphin-files.ts` + `home-items.ts`).
Reflecting live trash/moves, plus `rm` and working-directory `cd`, are tracked
in `.scratch/shell-commands/issues/` and build on this engine — they read a
files/trash snapshot that will be added to `CommandContext`._

## Conventions (see SPEC.md)

- No real shell parsing — commands are matched as exact verbs, except `cat`/
  `code`, which do a real filename → content/ref lookup.
- Adding a readable file = add it to `resolveTextFile`, **not** a new command
  branch.
- The engine imports only pure modules (data + resolvers), never a store, so it
  stays testable in isolation.

## Adding a new command

1. Add the branch in `runTerminalCommand` (`terminal-commands.ts`).
2. If it reads live state, add a field to `CommandContext` and populate it in
   `buildContext` (`TerminalApp.tsx`).
3. If it has a side effect, add a member to `CommandEffect` and a `case` to
   `applyCommandEffect` (`TerminalApp.tsx`) — keep the engine pure.
4. List it in `HELP_TEXT`.
5. Add a case to `terminal-commands.test.ts`.
6. Update the Commands table above.
