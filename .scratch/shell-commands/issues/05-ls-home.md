# 05 — `ls` / `ls ~`

**What to build:** A visitor typing bare `ls` (or `ls ~`) sees the contents of Home, and the listing reflects **live** filesystem state — a file trashed via `rm` or Dolphin no longer appears. This makes the terminal a real view of the same filesystem the rest of the desktop shares, not a hardcoded string.

**Blocked by:** 02 (needs live files/trash state from context).

**Status:** ready-for-agent

- [ ] Bare `ls` and `ls ~` list Home items from `listHomeItems`, filtered by live trash/destroyed state (trashed items omitted).
- [ ] Output style matches the existing `ls projects/` formatting (space-separated names on one line, or the repo's established convention).
- [ ] `ls projects/` continues to work unchanged.
- [ ] Engine reads the file state from context (ticket 02); no store import.
- [ ] `ls` (Home form) documented in `help`.
- [ ] Tests: Home listing with nothing trashed, and with a file trashed (it disappears).
- [ ] SHELL.md + APP.md updated.
