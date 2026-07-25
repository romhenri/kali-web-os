# 06 — `date`

**What to build:** A visitor typing `date` sees the real current date and time, formatted like a Linux `date` line — the same real clock the taskbar tray shows.

**Blocked by:** 02 (clock injected via context for deterministic tests).

**Status:** ready-for-agent

- [ ] `date` prints the current date/time in a Linux-ish format (e.g. `Sat Jul 25 14:03:11 UTC 2026`).
- [ ] The time comes from `ctx.now` (ticket 02), so the engine is deterministic under test.
- [ ] `date` appears in `help`.
- [ ] Test asserts exact formatting for a fixed injected `now`.
- [ ] SHELL.md + APP.md updated.
