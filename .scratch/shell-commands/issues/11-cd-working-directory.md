# 11 — `cd` (working-directory navigation)

**What to build:** A visitor can navigate the simulated filesystem: `cd projects` moves into the projects directory, the prompt updates to `root@kali:~/projects#`, and `ls`/`cat`/`rm`/`pwd` then operate relative to that directory. `cd ..` and `cd ~` (or bare `cd`) move back up / home. This turns the terminal from a flat command set into a stateful shell session over the existing content tree (Home, `projects/`, `experience/`).

**⚠️ SPEC conflict:** SPEC.md currently lists `cd`/virtual-filesystem navigation as an explicit **Non-Goal**. This ticket must first flip that decision in SPEC.md (move `cd` out of Non-Goals, describe the supported cwd model) before implementing — otherwise it contradicts the spec. Confirm with the owner that reversing the non-goal is intended.

**Blocked by:** 02 (cwd carried in context), 04 (`rm` becomes cwd-relative), 05 (`ls` becomes cwd-relative), 09 (`pwd` becomes cwd-aware). Sequenced last so those commands exist to retrofit.

**Status:** ready-for-agent

- [ ] SPEC.md updated: `cd`/cwd navigation moved out of Non-Goals with the supported model described (which directories exist, what `cd` accepts).
- [ ] Working directory is tracked in the terminal store and carried in the command context (ticket 02); it persists within a session.
- [ ] Supported: `cd <dir>` (into `projects`/`experience` from Home), `cd ..`, `cd ~` / bare `cd`; invalid target → `cd: <dir>: No such file or directory`.
- [ ] The prompt reflects the cwd (`root@kali:~`, `root@kali:~/projects`, …).
- [ ] `pwd` prints the real cwd; bare `ls` lists the cwd; `cat`/`rm` resolve names relative to cwd (absolute/`~`-anchored still work).
- [ ] Autocomplete/piping/history remain out of scope (still Non-Goals).
- [ ] Tests: cd into/out of a dir, prompt string, cwd-relative `ls`/`cat`, invalid cd.
- [ ] SHELL.md + APP.md updated.
