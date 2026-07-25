# 10 — `code <file>` (open in Kate)

**What to build:** A visitor typing `code resume.txt` (or a project/experience file) opens that file in the real Kate editor window — the same `openKateWithFile` entry point Dolphin uses to open a file. It's the terminal equivalent of double-clicking a file in the file manager. Unknown file gives a shell-style error.

**Blocked by:** 01 (emit an open-in-Kate effect).

**Status:** ready-for-agent

- [ ] `code <file>` resolves the filename to a Kate file reference and opens/focuses Kate on it (via the same path Dolphin uses).
- [ ] Works for the readable content files (about/resume and project/experience entries) — resolution shares the existing Kate/Dolphin file-ref logic, not a new hardcoded map.
- [ ] Unknown file → `code: <file>: No such file or directory`; no crash.
- [ ] Engine emits the effect (ticket 01); imports no store.
- [ ] `code` appears in `help`.
- [ ] Tests: known file opens Kate with the right ref, unknown file errors.
- [ ] SHELL.md + APP.md updated.
