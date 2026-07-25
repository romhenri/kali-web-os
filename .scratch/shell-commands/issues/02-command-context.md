# 02 — Command context: `runTerminalCommand(input, ctx)`

**What to build:** The command engine can read live system state (the filesystem's trash state, current settings, which app windows are open, the current time) *without* importing any store — the state is passed in as a context object. No visible behavior change on its own; this unlocks the read-commands (`ls` reflecting live trash, `neofetch`, `date`). Pure prefactor.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] `runTerminalCommand` takes a single context argument (e.g. `{ content, files, settings, openApps, now }`) instead of just `content`; the engine stays pure (reads only from what it's given, imports no store).
- [ ] `TerminalApp` builds that context from the live stores at call time (both the interactive and queued-command call sites) and passes it in.
- [ ] Existing commands (`whoami`, `cat`, `ls projects/`, `clear`, `help`, `sudo timeshift --restore`) behave identically; their tests pass with the new signature.
- [ ] Context fields are typed so a command reading `ctx.files`/`ctx.settings` is compile-checked.
- [ ] Tests construct a context fixture and confirm the engine reads from it deterministically (e.g. an injected `now`).
