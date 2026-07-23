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
| 06 | [Terminal (Konsole) + content layer (MDX)](.scratch/kali-desktop-portfolio/issues/06-terminal-and-content-layer.md) | 🔵 frontier | 01, 02, 05 |
| 07 | [Kate (text editor)](.scratch/kali-desktop-portfolio/issues/07-kate-editor.md) | ⬜ blocked | 01, 02, 05, 06 |
| 08 | [Dolphin (file explorer)](.scratch/kali-desktop-portfolio/issues/08-dolphin-file-explorer.md) | ⬜ blocked | 01, 02, 05, 07 |
| 09 | [Firefox ESR](.scratch/kali-desktop-portfolio/issues/09-firefox-esr.md) | 🔵 frontier | 01, 02, 05 |
| 10 | [Wireshark](.scratch/kali-desktop-portfolio/issues/10-wireshark.md) | 🔵 frontier | 01, 02, 05 |
| 11 | [Metasploit console](.scratch/kali-desktop-portfolio/issues/11-metasploit-console.md) | 🔵 frontier | 01, 02, 05 |
| 12 | [Settings (System Settings)](.scratch/kali-desktop-portfolio/issues/12-settings.md) | 🔵 frontier | 01, 02, 03, 04 |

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
The real package has no per-app icons or dragon logo, so the 7 app icons and
the launcher's dragon accent are original generated SVGs
(`src/components/icons/`), deliberately not redraws of any trademarked logo
(Firefox, Dolphin, Wireshark, Metasploit, Kali). Lookup via
`src/lib/icons/registry.ts` → `<AppIcon id="..." />`.

### 03 — Desktop shell
`Desktop.tsx` gates on a boot splash (`BootSplash.tsx`, dragon logo + progress
bar, ~1.6s) shown once per browser session via `sessionStorage`
(`kalei:boot-splash-seen`); `showSplash` starts as `null` so the server render
and the client's first paint match exactly. `Wallpaper.tsx` is a pure CSS
gradient/pattern. `DesktopIconGrid.tsx` renders Home/Documents/Trash (real
Vibrancy-Kali-Dark icons) — all three currently open the ticket-01 placeholder
window; ticket 08 will rewire Home/Documents to Dolphin.

### 04 — Taskbar
`Taskbar.tsx` reads open windows from the store, matched against the new
`APP_DEFINITIONS` registry for title/icon. `TaskbarEntry`'s "hover preview" is
a lightweight popover (icon + title + an empty placeholder box), not a true
live window-content thumbnail — a deliberate simplification for a portfolio
site. "Show Desktop" toggles by minimizing every currently-visible window and
focusing every open app on a second press. `SystemTray.tsx` clock ticks every
30s; volume/wifi/battery are static, decorative only.

### 05 — Application Launcher
`ApplicationLauncher.tsx`: dragon-icon button opens a menu with a search input
(filters by title) and, when not searching, an accordion of all 12 real Kali
categories. Selecting an app calls `openWindow` and closes the menu.

**New shared module — `src/lib/apps/registry.ts`**: `APP_DEFINITIONS` is the
single place every app registers its id/title/icon/category — introduced now
to head off a "shotgun surgery" risk a per-app registration would otherwise
cause across the Taskbar and Launcher. Currently only lists `placeholder`;
tickets 06-12 add their real entry here as each app is built.

## Notes for whoever continues this

- No issue tracker is configured (`/setup-matt-pocock-skills` hasn't been
  run) — this file + the `.scratch` ticket files are the source of truth
  until one is.
- Ticket 06 is the one that introduces the real MDX content layer; 07/08
  depend on it rather than duplicating content loading.
- Frontier as of now: 06, 09, 10, 11, 12 (all of 03/04's blockers are
  satisfied). 07/08 remain blocked on 06.
- Per `CLAUDE.md`: never commit without being explicitly told to in that
  turn, and never push to a remote under any circumstances.
