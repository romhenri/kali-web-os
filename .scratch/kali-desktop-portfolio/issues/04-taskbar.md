# 04 — Taskbar (KDE panel)

**What to build:** The bottom KDE-Plasma-styled panel: a live list of currently open windows (with hover preview), a decorative system tray (clock, volume, wifi, battery), and a "Show Desktop" button that minimizes everything at once. Reads directly from the ticket-01 store, so it stays in sync with whatever windows are open/focused/minimized at any moment.

**Blocked by:** 01, 02

**Status:** ready-for-agent

- [ ] Taskbar renders a list of currently open windows (from the store), updating live as windows open/close/minimize.
- [ ] Clicking a taskbar entry focuses (and restores, if minimized) the corresponding window.
- [ ] Hovering a taskbar entry shows a preview of that window.
- [ ] System tray shows a clock (real, ticking), plus decorative volume/wifi/battery icons (static/mocked values are acceptable — no real OS integration).
- [ ] "Show Desktop" button minimizes all open windows at once and restores them (or is a clear toggle) on a second interaction.
- [ ] Icons used throughout the taskbar come from the ticket-02 icon theme.
