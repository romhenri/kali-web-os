# 03 — `open <app>` / `close <app>`

**What to build:** A visitor can launch or close any app window from the terminal. `open dolphin` opens (or focuses) the Dolphin window; `open firefox` opens Firefox; `close kate` closes Kate. Names resolve against the real app registry, so it works for every registered app. An unknown name gives a shell-style error. This is the terminal driving the real window manager — the window actually appears/disappears on the desktop.

**Blocked by:** 01 (needs the effect union to emit an open/close-window effect).

**Status:** ready-for-agent

- [ ] `open <app>` opens the matching app window (or focuses it if already open); `close <app>` closes it.
- [ ] App names resolve via the app registry (accepts the app id and/or its lowercased title, e.g. both `terminal` and `konsole`); resolution is case-insensitive.
- [ ] The command emits a window-manager effect handled by `applyCommandEffect` (from ticket 01) — the engine itself imports no store.
- [ ] Unknown app → `open: <name>: no such application` (or similar), no crash.
- [ ] `open`/`close` appear in `help`.
- [ ] Tests cover: known app id, known title, case-insensitivity, unknown name.
- [ ] SHELL.md commands table + APP.md Konsole row updated.
