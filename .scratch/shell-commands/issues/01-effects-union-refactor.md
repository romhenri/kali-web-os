# 01 — Effects refactor: `CommandResult.effect` union + single handler

**What to build:** A visitor typing any command still sees exactly the same behavior as today (`clear` wipes the terminal, `sudo timeshift --restore` resets the filesystem), but the mechanism underneath changes so that adding a *new* side-effecting command is a one-line addition instead of touching two duplicated code paths. This is a pure prefactor — no visible behavior change.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] `CommandResult` no longer carries ad-hoc booleans (`clear`, `resetFiles`); it carries a single optional `effect` that is a discriminated union of side effects (initially `clear-screen` and `reset-files`).
- [ ] A single `applyCommandEffect(effect)` handler exists and is the one place effects are dispatched to stores / UI.
- [ ] Both places in `TerminalApp` that run a command (interactive `submit()` and the queued `pendingCommand` effect) route their result through that one handler — no duplicated per-flag `if` blocks.
- [ ] The `sudo timeshift --restore` reset and `clear` behave identically to before (verified in browser + existing tests still green).
- [ ] `terminal-commands.test.ts` asserts on the new `effect` shape; all existing command cases still covered.
