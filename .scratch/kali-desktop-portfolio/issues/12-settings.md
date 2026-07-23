# 12 — Settings (System Settings)

**What to build:** A KDE-System-Settings-styled window letting a visitor change the desktop wallpaper and accent color, with changes actually applied live to the Desktop (ticket 03) and Taskbar (ticket 04), and remembered across future visits — not just decorative.

**Blocked by:** 01, 02, 03, 04

**Status:** ready-for-agent

- [ ] Settings window lets the visitor pick between multiple wallpaper options and multiple accent colors.
- [ ] Selecting a wallpaper immediately changes the live Desktop (ticket 03) wallpaper.
- [ ] Selecting an accent color immediately re-themes accent-colored chrome across the Desktop, Taskbar (ticket 04), and Window title bars/buttons (ticket 01).
- [ ] The chosen wallpaper and accent color persist (via the same `localStorage` mechanism used for window state) and are still applied after a full page reload — a visitor's customization is remembered, not reset on their next visit.
- [ ] Settings is registered in the Application Launcher under an appropriate category and opens via the ticket-01 store.
