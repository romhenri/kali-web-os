# 04 — `rm <file>`

**What to build:** A visitor can trash a Home file from the terminal: `rm romhenri.txt` moves it to Trash, and it immediately disappears from Dolphin's Home view and the desktop icon grid (same store Dolphin uses). It's reversible via the existing `sudo timeshift --restore`. Trying to `rm` a file that isn't there, or is already trashed, gives a real `rm`-style error.

**Blocked by:** 01 (emit a move-to-trash effect), 02 (read live Home/trash state to validate the target).

**Status:** ready-for-agent

- [ ] `rm <file>` moves the named Home file to Trash via the files store (`moveToTrash`), mirroring Dolphin exactly.
- [ ] The target is validated against the live Home listing: unknown file → `rm: cannot remove '<file>': No such file or directory`; already-trashed → same/`No such file`.
- [ ] After `rm`, the file is gone from Dolphin Home and the desktop grid without a reload; `sudo timeshift --restore` brings it back.
- [ ] Engine emits the effect (ticket 01) and reads the file list from context (ticket 02); imports no store directly.
- [ ] `rm` appears in `help`.
- [ ] Tests: successful trash, unknown file, already-trashed file.
- [ ] SHELL.md + APP.md updated.
