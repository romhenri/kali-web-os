# 09 — Shell builtins: `echo` / `pwd` / `cowsay`

**What to build:** Three pure builtins that make the terminal feel real. `echo hello world` prints its arguments. `pwd` prints the working directory (`/root`). `cowsay <text>` renders the classic ASCII cow speech bubble around the text (a real Kali package). All are deterministic text transforms — no store, no side effects.

**Blocked by:** None — can start immediately (pure output, no prefactor needed).

**Status:** ready-for-agent

- [ ] `echo <text>` prints the argument text verbatim (empty `echo` prints a blank line).
- [ ] `pwd` prints `/root`.
- [ ] `cowsay <text>` prints the text inside the standard cow bubble (top/bottom border sized to the text, the cow ASCII beneath); empty `cowsay` still renders the cow with an empty bubble.
- [ ] All three appear in `help`.
- [ ] Tests cover each, including `cowsay` border sizing for a known string.
- [ ] SHELL.md + APP.md updated.

_Note: `pwd` returns a fixed `/root` here. If ticket 11 (`cd`) lands, `pwd` becomes cwd-aware — that retrofit is scoped in ticket 11, not here._
