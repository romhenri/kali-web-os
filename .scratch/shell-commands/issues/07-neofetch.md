# 07 — `neofetch`

**What to build:** A visitor typing `neofetch` sees a system-info readout — a Kali banner beside **live** stats: how many app windows are currently open, the current wallpaper and accent color (from Settings), the OS string, and the site owner's name from the CV content. It changes as the desktop state changes, so it's a real readout, not a static banner (unlike the decorative Metasploit/sqlmap art).

**Blocked by:** 02 (reads open-window count + settings + content from context).

**Status:** ready-for-agent

- [ ] `neofetch` renders a Kali/dragon banner plus a stats block including at least: OS (`Kali GNU/Linux Rolling`), host/user, uptime-or-similar, **open windows count**, **current accent**, **current wallpaper**, and the owner name from content.
- [ ] Every dynamic value is read from context (ticket 02); running it after opening another window / changing the accent reflects the new value.
- [ ] `neofetch` appears in `help`.
- [ ] Tests: given a context fixture, output contains the expected live values; changing the fixture changes the output.
- [ ] SHELL.md + APP.md updated.
