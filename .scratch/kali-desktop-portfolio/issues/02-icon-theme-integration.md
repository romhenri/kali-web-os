# 02 — Icon theme integration (Vibrancy-Kali-Dark)

**What to build:** The real "Vibrancy-Kali-Dark" icon set (from the GPL-2.0+ `gnome-theme-kali` package) wired into the project with correct attribution, plus a small utility for looking up an icon by app/desktop-item identifier — so every later ticket that renders an icon (desktop, taskbar, launcher, individual apps) has a real icon to use from day one instead of a placeholder.

**Blocked by:** None — can run in parallel with ticket 01.

**Status:** ready-for-agent

- [ ] Vibrancy-Kali-Dark icon assets are added to the project in a usable format (SVG/PNG as shipped upstream).
- [ ] A `LICENSE`/`NOTICE` file is added crediting the upstream `gnome-theme-kali` package (GPL-2.0+, copyright Kali/OffSec 2015–2019, originally authored by Jared Sot) and preserving required copyright notices.
- [ ] An icon-lookup utility resolves an icon for a given app/desktop-item identifier (e.g. terminal, dolphin, wireshark, metasploit, kate, settings, firefox, home, trash, documents), returning a usable icon reference/component.
- [ ] At least one real icon is rendered on screen (e.g. in the placeholder window from ticket 01) to verify the integration works end-to-end, not just that files exist in the repo.
