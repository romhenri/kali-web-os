# 07 — Kate (text editor)

**What to build:** A Kate-styled text-editor window that displays the real resume/about content (from the ticket-06 content layer) with syntax highlighting, as if reading a real text file. Reachable from the Application Launcher, and reusable as a target for Dolphin (ticket 08) to open files into.

**Blocked by:** 01, 02, 05, 06

**Status:** ready-for-agent

- [ ] Kate window renders the real resume/about content (via the ticket-06 content loader) with syntax/text highlighting appropriate to the file type being shown.
- [ ] Kate can be opened directly from the Application Launcher, defaulting to one piece of content (e.g. about/resume).
- [ ] Kate exposes a way to be opened with a specific piece of content/file identifier (so ticket 08's Dolphin can open a given file into it), without requiring Dolphin to duplicate any rendering logic.
- [ ] Kate is registered in the Application Launcher under an appropriate category.
