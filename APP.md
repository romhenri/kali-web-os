# App Status

| App | Status | Details |
|---|---|---|
| Konsole (Terminal) | Implemented | `whoami`, `cat <file>` (about.txt/resume.txt/kali.txt/romhenri.txt — real content, unknown file → `No such file or directory`), `ls projects/`, `clear`, `help`, `sudo timeshift --restore` (factory-resets trashed/destroyed files) |
| Dolphin | Implemented | Real folder tree (Home/Documents/Trash/projects/experience) backed by site content; full selection system (rubber-band, Ctrl/Shift-click, keyboard nav); trash/restore/empty-trash/permanent-delete; jumps to nearest surviving ancestor if its open folder is deleted |
| Kate | Implemented | Renders real about/resume/project/experience/text-file content with heading/list/code-fence/text line highlighting |
| System Settings | Implemented | Wallpaper + accent-color pickers, applied live and persisted to localStorage |
| Firefox ESR | Mock | Tabs list real project URLs from site content, but GitHub/LinkedIn tabs point at unfilled `replace-me` placeholder URLs; no real page rendering — each tab is a card with an "Open in a new tab" link (GitHub/LinkedIn block iframes) instead of an embedded page |
| Wireshark | Mock | Packet table is static hardcoded sample data; clicking a row only changes the highlighted detail line; no real capture |
| Metasploit | Mock | Static ASCII banner + blinking cursor prompt; not interactive, no commands run |
| sqlmap | Mock | Static ASCII banner (self-aware "decorative" note) + blinking `sqlmap>` prompt; not interactive, no injection runs |
| John the Ripper | Mock | Static ASCII banner (self-aware "decorative" note) + blinking `john>` prompt; not interactive, no cracking runs |
| Placeholder Window | Implemented (dev scaffold) | Leftover from the window-manager foundation ticket — demonstrates drag/resize/minimize/maximize/close + persistence and a real icon render; not a real "app," still listed in the Launcher |
