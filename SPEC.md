# Spec: Kali/KDE Desktop Portfolio Simulator

## Problem Statement

The user wants a portfolio/CV site that stands out from typical portfolio templates. A visitor (recruiter, hiring manager, fellow engineer) landing on a normal portfolio site sees the same layout everyone else uses — a hero section, a project grid, an about page — and has no memorable reason to explore it or remember the person behind it. The user wants their portfolio to double as a demonstration of technical craft and personality (security/Linux affinity) rather than just a static resume.

## Solution

Build a fully interactive, in-browser simulation of a Kali Linux desktop running KDE Plasma (2020.2-era, dark/Breeze theme), where the user's real CV content (bio, experience, projects, resume) is discovered by the visitor as if they were poking around a real Linux desktop — opening a Konsole terminal that runs real commands against a shared virtual filesystem (`whoami`, `cat resume.txt`, `ls`, `rm`, and more — see `SHELL.md`), browsing a Dolphin file manager that genuinely moves files to Trash and restores them, and opening a Firefox-ESR-styled browser with real links to GitHub/LinkedIn. The "desktop" is the whole interactive surface: boot splash, wallpaper with desktop icons, a KDE-style bottom taskbar (with interactive clock, volume, and clipboard trays) and an application launcher menu organized by real Kali tool categories, and a generic draggable/resizable/snappable window system that every "app" is built on top of. The apps are genuine, functional simulations — not static mockups — sharing one persisted state layer (window geometry, a virtual filesystem, and theme settings) so an action in one app is reflected across the others.

## User Stories

1. As a visitor, I want to see an optional boot/splash screen with an animated dragon logo and progress bar on my first visit, so that the experience feels like booting a real machine.
2. As a visitor, I want the boot splash to not replay on subsequent page loads within the same browser session, so that I'm not annoyed by it on every navigation.
3. As a visitor, I want to land on a desktop with a dark wallpaper (gradient or geometric pattern in the Kali dark palette) after the splash, so that the illusion of a real desktop environment is established immediately.
4. As a visitor, I want to see a grid of desktop shortcut icons on the left side (Home, Trash, Documents, etc.) in a Papirus/Breeze-Dark-inspired style, so that the desktop feels populated and navigable like a real Linux desktop.
5. As a visitor, I want a bottom taskbar styled like the KDE Plasma panel, so that the environment is instantly recognizable to anyone familiar with KDE.
6. As a visitor, I want an "Application Launcher" button in the bottom-left corner with a dragon icon, so that I have an obvious entry point to discover everything the site offers.
7. As a visitor, I want the taskbar to show a list of currently open windows in the center, so that I can see and switch between everything I have open, like a real taskbar.
8. As a visitor, I want to hover over an open window's taskbar entry and see a preview, so that I can identify which window is which without clicking blindly.
9. As a visitor, I want a system tray on the right side of the taskbar with a live clock, an adjustable volume control, a clipboard-history tray, and a wifi indicator, so that the desktop feels complete — the clock, volume, and clipboard trays are genuinely interactive, while wifi remains a themed indicator.
10. As a visitor, I want a "Show Desktop" button in the taskbar, so that I can quickly minimize everything and see the wallpaper, like a real desktop environment.
11. As a visitor, I want clicking the Application Launcher to open a menu with a search field and the real Kali tool categories (Information Gathering, Vulnerability Analysis, Web Application Analysis, Password Attacks, Wireless Attacks, Reverse Engineering, Exploitation Tools, Sniffing & Spoofing, Post Exploitation, Forensics, Reporting Tools, Social Engineering Tools), so that browsing the menu feels authentic to a real Kali install.
12. As a visitor, I want each category in the launcher to expand into a sublist of "apps" that map to actual content sections of the portfolio, so that navigating the fake menu structure always leads somewhere meaningful.
13. As a visitor, I want to search the Application Launcher by typing, so that I can jump directly to an app/section without browsing categories.
14. As a visitor, I want every app to open inside a generic, reusable window with a title bar, app icon, and minimize/maximize/close buttons styled like Breez Dark (thin-border squares), so that every app in the simulation feels visually consistent.
15. As a visitor, I want to drag a window by its title bar to reposition it, so that I can arrange my workspace like a real desktop.
16. As a visitor, I want to resize a window from its edges/corners, so that I can control how much of each app I see at once.
17. As a visitor, I want to click a window to bring it to the front and mark it as focused, so that overlapping windows behave the way I'd expect from any OS.
18. As a visitor, I want to minimize a window to the taskbar, so that I can temporarily hide it without closing it.
19. As a visitor, I want to maximize a window to fill the available desktop area, and restore it back to its previous position/size, so that I can focus on one app at a time.
20. As a visitor, I want to close a window entirely, so that it's removed from the desktop and the taskbar.
21. As a visitor, I want opening an app that's already open to bring its existing window to focus instead of opening a second copy, so that I never end up with duplicate windows for the same app cluttering my desktop.
22. As a visitor, I want my open windows, their positions, sizes, and open/minimized/maximized state to persist across page reloads, so that refreshing the page doesn't reset my whole session.
23. As a visitor, I want to press Escape to close the currently focused window, so that keyboard-only interaction is possible for basic window management.
24. As a visitor, I want to be able to move keyboard focus between open windows, so that the simulation has a baseline of keyboard accessibility.
25. As a visitor using a mobile device, I want to see a clear "desktop only" message instead of a broken window manager, so that I understand why the experience isn't available and am not confused by a broken layout.
26. As the site owner, I want windows to mount their contents lazily (only when opened), so that opening several apps at once doesn't cause jank or slowdowns.
27. As a visitor, I want to open a Terminal app styled like Konsole with a `root@kali:~#` prompt, so that it feels like a real terminal session.
28. As a visitor, I want to type real commands into the Terminal (`whoami`, `cat`, `ls`, `rm`, `open`, `neofetch`, `date`, `clear`, `help`, and more — see `SHELL.md`) and see realistic output built from the site owner's real content and the live desktop state, so that exploring the terminal both teaches me about the person behind the site and actually drives the desktop (opening apps, trashing files, re-theming).
29. As a visitor, I want to see a "command not found"-style message when I type an unrecognized command in the Terminal, so that the terminal feels like it's responding to arbitrary input even though only a fixed set of command verbs is implemented (`cat` itself does a real filename lookup rather than matching one hardcoded string per file).
30. As a visitor, I want to open a Firefox-ESR-styled browser with tabs, so that I can browse the site owner's real external links (GitHub, LinkedIn, project URLs) inside the simulation without leaving the desktop metaphor.
31. As a visitor, I want each browser tab in the Firefox app to represent a different real link/destination, so that I can explore multiple of the owner's profiles/projects within one window.
32. As a visitor, I want to open a Dolphin-styled file explorer showing folders like `~/projects`, `~/experience`, and a file like `~/resume.pdf`, so that I can browse the owner's content the way I'd browse files on a real desktop.
33. As a visitor, I want clicking a file/folder in the file explorer to open its corresponding real content, so that the file manager metaphor is functional, not just decorative.
34. As a visitor, I want to open a Wireshark-styled window that looks like a real packet capture tool, so that the desktop feels authentic to a security-focused Linux setup, even though it has no real packet-capture functionality.
35. As a visitor, I want to open a Metasploit-console-styled window with an ASCII banner, so that the desktop reinforces the security theme, even though it's purely decorative with no real exploitation functionality.
36. As a visitor, I want to open a Kate-styled text editor showing the owner's resume/about content with syntax highlighting, so that reading the raw content feels like reading a real text file in a real editor.
37. As a visitor, I want to open a Settings app styled like KDE System Settings, so that I can customize the wallpaper and accent color as a hidden bonus feature.
38. As a visitor, I want any wallpaper/accent-color customization I make in Settings to actually apply visually to the desktop, so that the Settings app is a genuine easter egg rather than another purely decorative window.
39. As a returning visitor, I want my wallpaper/accent-color choice from Settings to still be applied the next time I load the site, so that my customization is actually remembered rather than reset on every visit.
40. As the site owner, I want the app icons to be styled consistently with the real Kali "Vibrancy-Kali-Dark" icon theme (GPL-licensed), so that the visual fidelity to a real Kali/KDE desktop is as authentic as possible.
41. As the site owner, I want proper attribution/license notice included for the icon theme, so that the GPL licensing terms of the reused icon assets are respected.
42. As the site owner, I want the window manager's core state logic (open/close/focus/minimize/maximize/move/resize/persistence) to be reliably correct and covered by tests, so that regressions in window behavior are caught before they reach visitors.

## Implementation Decisions

**Stack** (previously decided, not re-litigated here): Next.js 14+ (App Router) with TypeScript; Tailwind CSS with a custom Kali-dark palette (near-black background such as `#1a1a2e`/`#0d1117`, Breeze-Dark cyan/light-blue accents, dragon motif as visual accent); Zustand for the window manager's global state; `react-rnd` for drag/resize interactions; Framer Motion for open/close/minimize/hover transitions.

**Window manager store**
- A single global store, keyed by a fixed set of app identifiers (one entry per registered app — the app registry `APP_DEFINITIONS` is the source of truth; currently Konsole, Kate, Leafpad, Dolphin, Firefox ESR, Wireshark, Metasploit, sqlmap, John the Ripper, KCalc, Calendar, and System Settings). Apps are singleton: only one window per app can exist at a time.
- Each window entry tracks: whether it's open, whether it's minimized, whether it's maximized, its position (x/y), its size (width/height), and its place in the focus/z-order.
- Store actions: open an app's window (creates it with default geometry, or focuses/restores it if already open — never duplicates), close a window, focus a window (brings it to top of z-order without altering any other window's geometry), minimize, maximize/restore (restore returns to the pre-maximize position and size), move, and resize.
- The store persists to `localStorage` (not `sessionStorage`) so that open windows, their geometry, and focus order survive a full page reload. The boot splash screen's "seen it already" flag is tracked separately via `sessionStorage`, since it's intentionally scoped to the browsing session rather than permanent.
- Only committed, meaningful state is persisted (open/closed, minimized/maximized, position, size, z-order). Transient interaction state (e.g., "currently being dragged") is not persisted.

**App naming and branding**: apps use the real names of the tools they imitate (Konsole, Dolphin, Wireshark, Metasploit, Firefox ESR) and the Kali branding/dragon motif throughout, rather than renamed/pun alternatives. This is a deliberate choice by the site owner, made with awareness of the trademark exposure involved in using a security distribution's branding on a personal/commercial portfolio site.

**Icon theme**: the real "Vibrancy-Kali-Dark" icon set (part of the `gnome-theme-kali` package, GPL-2.0+, copyright Kali/OffSec 2015–2019, originally authored by Jared Sot) is used directly for app and desktop icons, rather than generating placeholder SVGs or using an unrelated icon library. GPL-2.0+ permits this reuse (including in a commercial/portfolio context) provided copyright notices are preserved and the license is made available alongside the redistributed files — a `LICENSE`/`NOTICE` file crediting the upstream package must ship with the project. Separately from the GPL grant on the icon files themselves, the source copyright file flags that certain graphical elements (most notably the dragon) may carry independent trademark protection under Kali's trademark policy; the site owner accepts this residual risk, consistent with the decision to use real tool/brand names elsewhere.

**Content**: real CV content (bio, experience, projects, resume) lives in local MDX/Markdown files, parsed server-side. This content is the single source of truth read by every app that displays it (Terminal's `cat`/`ls` output, the Dolphin-styled file explorer, Kate, and the Firefox ESR app's links).

**SEO / rendering strategy**: explicitly deferred. No dedicated server-rendered, crawlable routes are being built for the CV content behind the desktop simulation at this stage — the desktop experience is the only surface. This is a deliberate scope cut, not an oversight; revisiting it (e.g., mirrored real routes rendering the same MDX content) is left for a future iteration.

**Mobile handling**: below the desktop breakpoint, the app renders a single "desktop only" notice screen and nothing else — no degraded single-window mode, no alternate content path to the CV material.

**Terminal app / shell engine**: a pure command → result engine (`src/lib/apps/terminal-commands.ts`) that maps a recognized command verb to output plus optional side effects, deliberately decoupled from the Konsole UI so future shell-style apps can reuse it — see `SHELL.md` for the full command catalog and the design. Reads derive from the real MDX content and live desktop state (open windows, filesystem/trash state, theme settings); side-effecting commands drive the real stores (open/close app windows, move files to Trash, re-theme the desktop) through a single effect channel rather than reaching into stores directly. `cat` is a real filename → content lookup (`resolveTextFile`), not one hardcoded case per file, so a new readable file isn't a new command branch. Any unrecognized command verb produces a "command not found"-style response. Working-directory navigation (`cd`) is in scope: the shell tracks a current directory over the virtual filesystem (Home, `projects/`, `experience/`), the prompt reflects it, and `ls`/`cat`/`rm` resolve relative to it (see the `shell-commands` tickets and `SHELL.md`). Up/down-arrow recall of previously entered commands (session-scoped history) is supported. Piping, autocomplete, a `history` builtin, and `!` history expansion remain out of scope.

**Firefox ESR / Dolphin**: Firefox ESR supports multiple open tabs within its single window, each pointing at one real external link/destination (GitHub, LinkedIn, project URLs) — this is how "multiple things open at once" is achieved for that app, without needing multi-instance windows. Dolphin is a file-explorer-styled view over the same folder structure described in the user stories (`~/projects`, `~/experience`, `~/resume.pdf`), where clicking an item opens the corresponding real content (routed through Kate or the relevant app).

**Decorative security-tool windows (Wireshark / Metasploit / sqlmap / John the Ripper)**: themed windows that reinforce the Kali setting without real packet-capture, exploitation, injection, or cracking functionality — static/styled content only (e.g., an ASCII banner and a non-interactive prompt). These are the deliberate exceptions in an otherwise functional app set; each is self-aware about being decorative.

**Functional apps**: most apps do real work beyond displaying content, sharing the persisted state layer — Konsole (runs commands against the virtual filesystem), Dolphin (moves files to Trash and restores them), Kate/Leafpad (open real content files), KCalc (a working calculator), Calendar, and System Settings. System Settings lets the visitor change the desktop wallpaper and accent color, applied live and persisted (same `localStorage` mechanism as window state) so it's remembered on the next visit.

**Contact**: removed from scope entirely — no contact form or fake email client app is being built. Contact information, if surfaced at all, is left for a future decision.

## Testing Decisions

A good test here exercises a module's public behavior and resulting state — never its internals (no reaching into z-index counters, no snapshotting implementation-only fields). The window manager store was the first and foundational test seam: its logic (open, close, focus, minimize, maximize/restore, move, resize, and persistence/rehydration), tested at the store level with no DOM rendering and no mocking of `react-rnd` or Framer Motion (drag/resize interaction mechanics are treated as already covered by `react-rnd` upstream; visual transitions are not covered by this seam). As the scope grew, the same store-/pure-function-level approach was extended to the other logic modules that carry real behavior — the shell command engine, snap-zone geometry, the files/settings stores, the content-derived file listings, and the calculator — while purely presentational components stay uncovered.

Representative scenarios this seam must cover:
- Opening an app's window for the first time creates an entry with sensible default geometry and marks it focused/open.
- Opening an app that is already open focuses/restores the existing window rather than creating a second one.
- Closing a window removes it from the open set and, if it was focused, focus falls back sensibly (e.g., to the next most-recently-focused open window, or to none).
- Minimizing a window hides it (excludes it from the visible/rendered set) without discarding its position/size.
- Maximizing a window records its pre-maximize geometry and applies full-desktop geometry; restoring returns exactly to the pre-maximize geometry.
- Moving/resizing a window updates only that window's position/size, leaving all other open windows' state untouched.
- Focusing a window updates the z-order/focus such that it renders above all other open windows, without mutating their geometry.
- Persisted state (open apps, geometry, minimized/maximized flags, focus order) rehydrates correctly after a simulated reload.

Vitest runs these store-/logic-level tests, since they require no browser DOM and no Next.js runtime.

## Out of Scope

- SEO-oriented server-rendered/crawlable routes for the CV content (explicitly deferred).
- Any mobile fallback beyond a static "desktop only" notice (no degraded single-window mode, no mobile content path).
- A Contact app/form of any kind, real or decorative.
- Multi-instance windows for any app (all apps are singleton; Firefox's multi-tab support is the only exception mechanism).
- Shell-parser-level Terminal behavior: piping, autocomplete, a `history` builtin, and `!` history expansion. (`cd`/virtual-filesystem navigation and up/down-arrow history recall were excluded in v1 but are now in scope — see the `shell-commands` tickets.)
- Real functionality for the decorative security-tool apps (Wireshark, Metasploit, sqlmap, John the Ripper — all decorative-only).
- Real email-sending or backend infrastructure of any kind.

## Further Notes

- This spec has grown beyond its original v1 scope. The v1 milestone (window manager foundation + the first apps: Konsole, Kate, Dolphin, Firefox ESR, Wireshark, Metasploit, System Settings) shipped; the current, larger scope adds more apps (Leafpad, KCalc, Calendar, sqlmap, John the Ripper), window edge snapping/tiling, interactive taskbar trays (volume, clipboard), Launcher favorites/tabs, image wallpapers, and the expanding shell engine (`SHELL.md`). References throughout have been updated from the v1 "fake/decorative simulation" framing to reflect the genuinely functional apps.
- The order in which individual apps get built was intentionally not decided by the original spec; the site owner makes that sequencing call at implementation kickoff, after the window manager foundation (store, generic `Window` component, Taskbar, Desktop, Application Launcher) exists.
- This spec was produced from a `/grilling` session rather than a full interview pass at spec time — see that session's decisions for the reasoning behind each choice above (in particular, the trademark and licensing tradeoffs around real branding and the real icon theme).
- No issue tracker/triage-label vocabulary was configured for this project (`/setup-matt-pocock-skills` has not been run), so this spec is saved as a local file rather than published to a tracker; it can be moved into a tracker later once one is configured.
