# 08 — `theme accent <color>` / `theme wallpaper <id>`

**What to build:** A visitor can re-theme the whole desktop from the terminal. `theme accent red` recolors the desktop live (window borders, taskbar, wallpaper glow) and persists across reload — exactly what the Settings app's picker does. `theme wallpaper <id>` swaps the wallpaper. Bare `theme` lists the valid accents and wallpapers. Invalid values give a helpful error listing the options.

**Blocked by:** 01 (emit a settings effect).

**Status:** ready-for-agent

- [ ] `theme accent <color>` sets the accent via the settings store (same values Settings offers); applied live + persisted.
- [ ] `theme wallpaper <id>` sets the wallpaper via the settings store; applied live + persisted.
- [ ] Bare `theme` prints the available accents and wallpaper ids.
- [ ] Invalid accent/wallpaper → error naming the valid options; no crash.
- [ ] Valid option lists are sourced from the same definitions Settings uses (no second hardcoded list).
- [ ] Engine emits the effect (ticket 01); imports no store.
- [ ] `theme` appears in `help`.
- [ ] Tests: valid accent, valid wallpaper, bare `theme` lists options, invalid value errors.
- [ ] SHELL.md + APP.md updated.
