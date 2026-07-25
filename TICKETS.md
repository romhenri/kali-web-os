# Tickets

Tracker for the Kali/KDE desktop-simulator portfolio (see `SPEC.md`). Full ticket
bodies live under `.scratch/kali-desktop-portfolio/issues/`, numbered in
dependency order. This file is the at-a-glance status board.

All 12 tickets are now implemented (uncommitted — see bottom of this file).

| # | Ticket | Status |
|---|--------|--------|
| 01 | [Window manager core + Window shell](.scratch/kali-desktop-portfolio/issues/01-window-manager-core.md) | ✅ done, committed (`c4cb67a`) |
| 02 | [Icon theme integration (Vibrancy-Kali-Dark)](.scratch/kali-desktop-portfolio/issues/02-icon-theme-integration.md) | ✅ done, committed (`c4cb67a`) |
| 03 | [Desktop shell (wallpaper + icon grid + boot splash)](.scratch/kali-desktop-portfolio/issues/03-desktop-shell.md) | ✅ done, uncommitted |
| 04 | [Taskbar (KDE panel)](.scratch/kali-desktop-portfolio/issues/04-taskbar.md) | ✅ done, uncommitted |
| 05 | [Application Launcher (Kali menu)](.scratch/kali-desktop-portfolio/issues/05-application-launcher.md) | ✅ done, uncommitted |
| 06 | [Terminal (Konsole) + content layer (MDX)](.scratch/kali-desktop-portfolio/issues/06-terminal-and-content-layer.md) | ✅ done, uncommitted |
| 07 | [Kate (text editor)](.scratch/kali-desktop-portfolio/issues/07-kate-editor.md) | ✅ done, uncommitted |
| 08 | [Dolphin (file explorer)](.scratch/kali-desktop-portfolio/issues/08-dolphin-file-explorer.md) | ✅ done, uncommitted |
| 09 | [Firefox ESR](.scratch/kali-desktop-portfolio/issues/09-firefox-esr.md) | ✅ done, uncommitted |
| 10 | [Wireshark](.scratch/kali-desktop-portfolio/issues/10-wireshark.md) | ✅ done, uncommitted |
| 11 | [Metasploit console](.scratch/kali-desktop-portfolio/issues/11-metasploit-console.md) | ✅ done, uncommitted |
| 12 | [Settings (System Settings)](.scratch/kali-desktop-portfolio/issues/12-settings.md) | ✅ done, uncommitted |

## Shell commands (new — see `SHELL.md`, `.scratch/shell-commands/issues/`)

New Konsole/shell-engine commands, each wired to real system state (no
decorative-only commands). Two prefactors first, then the command slices —
after the prefactors, 03–10 can proceed in parallel; 11 (`cd`) is sequenced
last and needs a SPEC non-goal reversal.

| # | Ticket | Blocked by | Status |
|---|--------|-----------|--------|
| 01 | [Effects union refactor](.scratch/shell-commands/issues/01-effects-union-refactor.md) | — | ✅ done, uncommitted |
| 02 | [Command context](.scratch/shell-commands/issues/02-command-context.md) | — | ✅ done, uncommitted |
| 03 | [`open`/`close <app>`](.scratch/shell-commands/issues/03-open-close-apps.md) | 01 | ✅ done, uncommitted |
| 04 | [`rm <file>`](.scratch/shell-commands/issues/04-rm-file.md) | 01, 02 | ready-for-agent (file-move agent) |
| 05 | [`ls` / `ls ~`](.scratch/shell-commands/issues/05-ls-home.md) | 02 | ready-for-agent (file-move agent) |
| 06 | [`date`](.scratch/shell-commands/issues/06-date.md) | 02 | ✅ done, uncommitted |
| 07 | [`neofetch`](.scratch/shell-commands/issues/07-neofetch.md) | 02 | ✅ done, uncommitted |
| 08 | [`theme accent`/`wallpaper`](.scratch/shell-commands/issues/08-theme.md) | 01 | ✅ done, uncommitted |
| 09 | [builtins: `echo`/`pwd`/`cowsay`](.scratch/shell-commands/issues/09-builtins-echo-pwd-cowsay.md) | — | ✅ done, uncommitted |
| 10 | [`code <file>` (open in Kate)](.scratch/shell-commands/issues/10-code-open-in-kate.md) | 01 | ✅ done, uncommitted |
| 11 | [`cd` (working directory)](.scratch/shell-commands/issues/11-cd-working-directory.md) | 02, 04, 05, 09 | ready-for-agent ⚠️ SPEC conflict |

## Backlog

### Copy + file editing (built on the user-item seam)

Move (relocate) shipped as fully functional — context-menu "Move to ▸",
Cut/Paste, and drag-and-drop, all persisted through the move overlay (see
`STORAGE.md`). **Copy** and **file editing / New file** are deferred here
because they are the first features that create content the baseline does not
contain, which the current overlay (relocate/trash/destroy of *baseline* items)
can't represent.

Build on the **user-item record** reserved in `STORAGE.md`:
`{ id: "file:user:<uuid>", name, parentFolder, content, sourceKind }` stored in
the files-store overlay, resolved with no baseline counterpart. Scope:

- New `file:user:*` id family + persisted user-item records in the overlay.
- Content resolution branches: Kate/Leafpad/Dolphin/Home read a user item's
  content from the overlay instead of `content/`.
- **Copy**: duplicate a source into a new user item (`"<name> (copy)"`,
  incrementing on repeats); wire "Copy" into the Cut/Paste flow and menus.
- **Editing / New file**: create and edit user-item content.

## Done

### 01 — Window manager core + Window shell
Zustand store (open/close/focus/minimize/maximize/restore/move/resize),
persisted to `localStorage` with manual client-side rehydration
(`skipHydration` + `WindowManagerHydration`) to avoid SSR hydration
mismatches. Generic `Window` component on react-rnd + Framer Motion. Escape
closes the focused window; Ctrl+Tab (Ctrl+Shift+Tab reverse) cycles focus
among open windows.

### 02 — Icon theme integration
Real Vibrancy-Kali-Dark (GPL-2.0+) SVGs used for Home/Documents/Trash
(`public/icons/vibrancy-kali-dark/`, with `NOTICE.md` + verbatim `COPYING`).
The real package has no per-app icons or dragon logo, so — per user decision —
the 7 app icons and the launcher's dragon accent are original generated SVGs
(`src/components/icons/`), deliberately not redraws of any trademarked logo
(Firefox, Dolphin, Wireshark, Metasploit, Kali). Lookup via
`src/lib/icons/registry.ts` → `<AppIcon id="..." />`.

Committed as `c4cb67a`, after a `/code-review` pass fixed: store logic
duplication, a broken window-close exit animation, the SSR hydration-mismatch
risk, and the GPL license text being linked instead of bundled.

### 03 — Desktop shell
`Desktop.tsx` gates on a boot splash (`BootSplash.tsx`, dragon logo + progress
bar, ~1.6s) shown once per browser session via `sessionStorage`
(`kalei:boot-splash-seen`); `showSplash` starts as `null` so the server render
and the client's first paint match exactly. `Wallpaper.tsx` is a pure CSS
gradient/pattern (now driven by the ticket-12 wallpaper/accent settings).
`DesktopIconGrid.tsx` renders Home/Documents/Trash (real Vibrancy-Kali-Dark
icons); Home/Documents open Dolphin (ticket 08), Trash opens the ticket-01
placeholder (no dedicated app of its own).

### 04 — Taskbar
`Taskbar.tsx` reads open windows from the store, matched against
`APP_DEFINITIONS` (`src/lib/apps/registry.ts`) for title/icon. `TaskbarEntry`'s
"hover preview" is a lightweight popover (icon + title + an empty placeholder
box), not a true live window-content thumbnail — a deliberate simplification
for a portfolio site. "Show Desktop" minimizes every currently-visible window
and tracks exactly which ones it hid (`hiddenByShowDesktop` local state), so a
second press restores only those — not every open window, which would wrongly
un-minimize anything the visitor had already minimized by hand. `SystemTray.tsx`
clock ticks every 30s; volume/wifi/battery are static, decorative only.

### 05 — Application Launcher
`ApplicationLauncher.tsx`: dragon-icon button opens a menu with a search input
(filters by title) and, when not searching, an accordion of all 12 real Kali
categories. Selecting an app calls `openWindow` and closes the menu.

**Shared module — `src/lib/apps/registry.ts`**: `APP_DEFINITIONS` is the single
place every app registers its id/title/icon/category — introduced with this
ticket (a bit ahead of strict scope) to head off the "shotgun surgery" a
per-app registration would otherwise cause across the Taskbar and Launcher.

### 06 — Terminal + content layer
Real CV content lives in `content/*.md` (about, resume) and `content/{projects,experience}/*.md`,
parsed server-side by `src/lib/content/loader.ts` (hand-rolled frontmatter
parser, not a dependency — the field set is tiny) and passed down from
`page.tsx` (Server Component) → `Desktop` → `WindowsLayer` as a plain prop,
since RSC-as-children wasn't in scope. **The shipped content is placeholder/
template text — replace `content/about.md`, `content/resume.md`, and the
`content/projects/`, `content/experience/` entries with your real bio, resume,
and work history/projects before this goes live.**

Terminal (`TerminalApp.tsx`) has a fixed command set (`whoami`, `cat about.txt`,
`ls projects/`, `cat resume.txt`, `clear`, `help`), resolved by the pure,
tested `runTerminalCommand` (`src/lib/apps/terminal-commands.ts`) — no shell
parsing, matches SPEC.md exactly.

### 07 — Kate
`KateApp.tsx` displays whichever file is "open" per a small dedicated store
(`src/lib/apps/kate-store.ts`, separate from the window-manager store since
it's app-specific content-selection, not window geometry). `openKateWithFile(ref)`
is the one entry point other apps (Dolphin) use to both select a file and
open/focus the Kate window. "Syntax highlighting" is a deliberately simple
line-level Markdown classifier (`classifyMarkdownLines`) — headings/lists/code
fences get different colors — not a full Markdown/AST parser.

### 08 — Dolphin
`DolphinApp.tsx` browses `~/` (resume.pdf), `~/projects`, `~/experience`,
sourced via `listDolphinFiles` (`src/lib/apps/dolphin-files.ts`) from the same
content loader Terminal/Kate use. Clicking a file calls `openKateWithFile`.
Desktop's Home/Documents icons (ticket 03) open Dolphin.

### 09 — Firefox ESR
`FirefoxApp.tsx` has tabs for GitHub, LinkedIn (both placeholder URLs — replace
in `FirefoxApp.tsx`'s `FIXED_TABS`), and one tab per project (using each
project's `url` frontmatter field). GitHub/LinkedIn refuse iframing
(X-Frame-Options), so each tab shows a small "loaded page" card with a real
`target="_blank"` link rather than a broken embed.

### 10 — Wireshark / 11 — Metasploit console
Both purely decorative and static, as specced: `WiresharkApp.tsx` is a fixed
sample packet list + detail pane; `MetasploitApp.tsx` is an ASCII banner.

### 12 — Settings
`SettingsApp.tsx` lets a visitor pick one of 3 wallpapers and one of 4 accent
colors (`src/lib/settings/{wallpapers,accents}.ts`), applied live via a
dedicated, `localStorage`-persisted store (`src/lib/settings/store.ts`, same
`skipHydration` + manual-rehydrate pattern as the window-manager store — see
`SettingsHydration.tsx`). The accent is exposed as CSS custom properties
(`--accent`, `--accent-rgb`) on the `Desktop` root, consumed by `Window`
(focused border + title-bar buttons), `Taskbar`/`TaskbarEntry` (borders,
focused-entry tint), and `Wallpaper` (glow tint) via a shared `accentRgba(alpha)`
helper — not every cyan-tinted pixel in the app was retargeted (Terminal's
green text and the generated app icons keep their own fixed color), only the
surfaces the ticket named.

## `/code-review` pass (tickets 03-12)

Two sub-agent reviews (Standards + Spec) ran against the diff before this was
left ready-to-commit. The review sub-agents were flaky this session (repeated
"connection closed mid-response" failures — an infrastructure issue, not a
finding) and needed resuming more than once. Fixes applied:

- Consolidated the accent color and wallpaper option data from three/two
  parallel `Record<Id, X>` maps each into one `Record<Id, Definition>` map
  per concept (`ACCENTS`, `WALLPAPERS`) — was a Primitive Obsession/Data Clump.
- Extracted `accentRgba(alpha)` so the `rgba(var(--accent-rgb, <fallback>), <alpha>)`
  idiom exists in one place instead of four independent hardcoded copies.
- **Real bug fix**: `Taskbar`'s "Show Desktop" restore path used to call
  `focusWindow` on every open app, which would wrongly un-minimize windows the
  visitor had already minimized by hand before ever pressing the button — now
  it only restores the specific set it minimized.
- Window title-bar buttons (minimize/maximize/close) didn't pick up the accent
  color, only the window's outer focused border did — now themed too.
- Settings' wallpaper picker showed three identical static swatches instead of
  a preview of each option's actual gradient — fixed.
- Extracted `listDolphinFiles` (`src/lib/apps/dolphin-files.ts`) so Dolphin
  doesn't reach into `content.projects`/`content.experience` directly to build
  Kate file references — was Feature Envy; now lives next to its inverse
  (`resolveKateFile`).
- `WindowsLayer`'s per-app content map was typed `Record<string, ReactNode>`;
  narrowed to `Record<AppId, ReactNode>` so forgetting to wire up a new app is
  a type error, not a silently-`undefined` window.

## Uncommitted work

Tickets 03 through 12 are implemented, typechecked, linted (53 tests passing),
and build clean, but **not committed** — per the `CLAUDE.md` rule, commits
only happen on explicit instruction.

## Notes for whoever continues this

- No issue tracker is configured (`/setup-matt-pocock-skills` hasn't been
  run) — this file + the `.scratch` ticket files are the source of truth
  until one is.
- **Placeholder content to replace before going live**: `content/about.md`,
  `content/resume.md`, `content/projects/*.md`, `content/experience/*.md`
  (ticket 06), and the GitHub/LinkedIn URLs in `FirefoxApp.tsx`'s `FIXED_TABS`
  (ticket 09).
- Not verified in an actual browser this session (no browser-automation tool
  available) — validated via typecheck/ESLint/tests/production build, plus
  `curl` smoke tests against a dev server already running on port 3000.
  Worth manually checking: boot splash animation, drag/resize, taskbar hover
  preview, launcher outside-click-to-close, and the Settings wallpaper/accent
  picker actually re-theming everything live.
- Per `CLAUDE.md`: never commit without being explicitly told to in that
  turn, and never push to a remote under any circumstances.
