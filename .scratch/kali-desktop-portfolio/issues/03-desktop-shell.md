# 03 — Desktop shell (wallpaper + icon grid + boot splash)

**What to build:** The desktop surface a visitor lands on: an optional boot/splash screen on first visit (animated dragon logo, progress bar, shown once per browser session via `sessionStorage`), a dark Kali-styled wallpaper, and a grid of desktop shortcut icons (Home, Trash, Documents, etc., using the real icon theme from ticket 02) that open windows via the store from ticket 01.

**Blocked by:** 01, 02

**Status:** ready-for-agent

- [ ] Boot/splash screen with animated dragon logo and progress bar shows on first visit only; does not replay on subsequent loads within the same session (`sessionStorage`-gated, distinct from the window manager's `localStorage` persistence).
- [ ] Dark wallpaper (gradient or geometric pattern in the Kali dark palette) renders behind everything once the splash completes/is skipped.
- [ ] A grid of desktop shortcut icons (Home, Trash, Documents, at minimum) renders on the left side, styled with the Vibrancy-Kali-Dark icons from ticket 02.
- [ ] Clicking a desktop icon opens a window via the ticket-01 store (a stub/placeholder window is acceptable for icons whose real destination app isn't built yet — e.g. Home/Documents will be rewired to Dolphin in ticket 08).
- [ ] Desktop renders correctly with zero windows open (post "Show Desktop" state, conceptually) and with several windows open simultaneously.
