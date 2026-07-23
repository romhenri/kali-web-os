# 06 — Terminal (Konsole) + content layer (MDX)

**What to build:** The real CV content layer (bio, experience, projects, resume as local MDX/Markdown files, parsed server-side) plus the Terminal app: a Konsole-styled window with a `root@kali:~#` prompt that recognizes a fixed set of commands and prints real output derived from that content. Reachable from the Application Launcher.

**Blocked by:** 01, 02, 05

**Status:** ready-for-agent

- [ ] Real bio/experience/projects/resume content exists as local MDX/Markdown files with a server-side loader/parser other apps can reuse.
- [ ] Terminal window styled like Konsole, showing a `root@kali:~#` prompt and accepting typed input.
- [ ] Recognized commands: `whoami`, `cat about.txt`, `ls projects/`, `cat resume.txt`, `clear`, `help` — each producing output derived from the real MDX content (not hardcoded strings duplicating it).
- [ ] Any unrecognized command produces a "command not found"-style response instead of silently failing or crashing.
- [ ] Terminal is registered in the Application Launcher (ticket 05) under an appropriate category and opens via the ticket-01 store.
