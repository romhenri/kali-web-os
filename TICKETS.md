# Tickets

Tracker for the Kali/KDE desktop-simulator portfolio (see `SPEC.md`). Full ticket
bodies live under `.scratch/kali-desktop-portfolio/issues/`, numbered in
dependency order. This file is the at-a-glance status board — update it as
tickets move from frontier → in progress → done.

Legend: ✅ done · 🔵 frontier (unblocked, ready to start) · ⬜ blocked

| # | Ticket | Status | Blocked by |
|---|--------|--------|------------|
| 01 | [Window manager core + Window shell](.scratch/kali-desktop-portfolio/issues/01-window-manager-core.md) | ✅ done | None |
| 02 | [Icon theme integration (Vibrancy-Kali-Dark)](.scratch/kali-desktop-portfolio/issues/02-icon-theme-integration.md) | ✅ done | None |
| 03 | [Desktop shell (wallpaper + icon grid + boot splash)](.scratch/kali-desktop-portfolio/issues/03-desktop-shell.md) | ✅ done | 01, 02 |
| 04 | [Taskbar (KDE panel)](.scratch/kali-desktop-portfolio/issues/04-taskbar.md) | ✅ done | 01, 02 |
| 05 | [Application Launcher (Kali menu)](.scratch/kali-desktop-portfolio/issues/05-application-launcher.md) | ✅ done | 01, 02 |
| 06 | [Terminal (Konsole) + content layer (MDX)](.scratch/kali-desktop-portfolio/issues/06-terminal-and-content-layer.md) | ✅ done | 01, 02, 05 |
| 07 | [Kate (text editor)](.scratch/kali-desktop-portfolio/issues/07-kate-editor.md) | ✅ done | 01, 02, 05, 06 |
| 08 | [Dolphin (file explorer)](.scratch/kali-desktop-portfolio/issues/08-dolphin-file-explorer.md) | ✅ done | 01, 02, 05, 07 |
| 09 | [Firefox ESR](.scratch/kali-desktop-portfolio/issues/09-firefox-esr.md) | ✅ done | 01, 02, 05 |
| 10 | [Wireshark](.scratch/kali-desktop-portfolio/issues/10-wireshark.md) | ✅ done | 01, 02, 05 |
| 11 | [Metasploit console](.scratch/kali-desktop-portfolio/issues/11-metasploit-console.md) | ✅ done | 01, 02, 05 |
| 12 | [Settings (System Settings)](.scratch/kali-desktop-portfolio/issues/12-settings.md) | 🔵 frontier | 01, 02, 03, 04 |

## Done

### 01 — Window manager core + Window shell
Zustand store (open/close/focus/minimize/maximize/restore/move/resize),
persisted to `localStorage` with manual client-side rehydration
(`skipHydration` + `WindowManagerHydration`) to avoid SSR hydration
mismatches. Generic `Window` component on react-rnd + Framer Motion.

### 02 — Icon theme integration
Real Vibrancy-Kali-Dark (GPL-2.0+) SVGs used for Home/Documents/Trash, with
`NOTICE.md` + verbatim `COPYING`. The 7 app icons and the launcher's dragon
accent are original generated SVGs, deliberately not redraws of any
trademarked logo. Lookup via `src/lib/icons/registry.ts` → `<AppIcon id="..." />`.

### 03 — Desktop shell
Boot splash (dragon logo + progress bar) shown once per session via
`sessionStorage`. Themeable wallpaper. Desktop shortcut icons
(Home/Documents/Trash).

### 04 — Taskbar
Open-window list (matched against `APP_DEFINITIONS`), hover preview (a
lightweight popover, not a live thumbnail), system tray, Show Desktop.

### 05 — Application Launcher
Search + accordion of all 12 real Kali categories. Introduced
`src/lib/apps/registry.ts` (`APP_DEFINITIONS`) as the single place every app
registers its id/title/icon/category.

### 06 — Terminal + content layer
Real CV content lives in `content/*.md` (about, resume) and
`content/{projects,experience}/*.md`, parsed server-side by
`src/lib/content/loader.ts` (hand-rolled frontmatter parser) and passed down
from `page.tsx` (Server Component) → `Desktop` → `WindowsLayer` as a plain
prop. **The shipped content is placeholder/template text — replace
`content/about.md`, `content/resume.md`, and the `content/projects/`,
`content/experience/` entries with your real bio, resume, and work
history/projects before this goes live.**

Terminal has a fixed command set (`whoami`, `cat about.txt`, `ls projects/`,
`cat resume.txt`, `clear`, `help`), resolved by the pure, tested
`runTerminalCommand` — no shell parsing.

### 07 — Kate
Displays whichever file is "open" per a small dedicated store
(`src/lib/apps/kate-store.ts`, separate from the window-manager store since
it's app-specific content-selection, not window geometry). `openKateWithFile(ref)`
is the one entry point other apps use to both select a file and open/focus
Kate. "Syntax highlighting" is a deliberately simple line-level Markdown
classifier, not a full Markdown/AST parser.

### 08 — Dolphin
Browses `~/` (resume.pdf), `~/projects`, `~/experience`. Clicking a file
calls `openKateWithFile`. Desktop's Home/Documents icons now open Dolphin.

### 09 — Firefox ESR
Tabs for GitHub, LinkedIn (placeholder URLs — replace in `FirefoxApp.tsx`'s
`FIXED_TABS`), and one tab per project. GitHub/LinkedIn refuse iframing
(X-Frame-Options), so each tab shows a small "loaded page" card with a real
`target="_blank"` link rather than a broken embed.

### 10 — Wireshark / 11 — Metasploit console
Both purely decorative and static, as specced.

## Notes for whoever continues this

- No issue tracker is configured (`/setup-matt-pocock-skills` hasn't been
  run) — this file + the `.scratch` ticket files are the source of truth
  until one is.
- **Placeholder content to replace before going live**: `content/about.md`,
  `content/resume.md`, `content/projects/*.md`, `content/experience/*.md`
  (ticket 06), and the GitHub/LinkedIn URLs in `FirefoxApp.tsx`'s
  `FIXED_TABS` (ticket 09).
- Ticket 12 (Settings) is the last one left — blocked only by 01-04, all
  satisfied.
- Per `CLAUDE.md`: never commit without being explicitly told to in that
  turn, and never push to a remote under any circumstances.
