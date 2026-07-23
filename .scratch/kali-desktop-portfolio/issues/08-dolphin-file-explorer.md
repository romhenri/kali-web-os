# 08 — Dolphin (file explorer)

**What to build:** A Dolphin-styled file explorer browsing a folder structure (`~/projects`, `~/experience`, `~/resume.pdf`) built from the real content layer (ticket 06). Clicking a file opens it in Kate (ticket 07). Also rewires the Desktop's "Home"/"Documents" icons (ticket 03) to open Dolphin instead of the placeholder.

**Blocked by:** 01, 02, 05, 07

**Status:** ready-for-agent

- [ ] Dolphin window shows a folder tree/list including `~/projects`, `~/experience`, and `~/resume.pdf`, sourced from the real content layer (ticket 06), not a separately hardcoded structure.
- [ ] Clicking a file in Dolphin opens it in Kate (ticket 07) with the correct content loaded.
- [ ] Clicking a folder navigates into it and shows its contents (e.g. individual projects inside `~/projects`).
- [ ] The Desktop's "Home" and "Documents" icons (ticket 03) now open Dolphin at the appropriate starting path instead of the ticket-01 placeholder.
- [ ] Dolphin is registered in the Application Launcher under an appropriate category.
