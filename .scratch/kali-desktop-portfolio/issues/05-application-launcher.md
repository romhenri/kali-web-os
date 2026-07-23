# 05 — Application Launcher (Kali menu)

**What to build:** The "Application Launcher" menu opened from a dragon-icon button in the taskbar's bottom-left corner: a search field plus the real Kali tool categories (Information Gathering, Vulnerability Analysis, Web Application Analysis, Password Attacks, Wireless Attacks, Reverse Engineering, Exploitation Tools, Sniffing & Spoofing, Post Exploitation, Forensics, Reporting Tools, Social Engineering Tools), each expanding into a sublist of apps. Demonstrated end-to-end by opening the ticket-01 placeholder window from the menu.

**Blocked by:** 01, 02

**Status:** ready-for-agent

- [ ] Launcher button (dragon icon, from ticket 02) sits in the taskbar's bottom-left corner and toggles the menu open/closed.
- [ ] Menu lists all real Kali categories named above, each expandable into a sublist of app entries.
- [ ] Typing in the search field filters/jumps directly to matching app entries across all categories.
- [ ] Selecting an app entry opens that app's window via the ticket-01 store (demonstrated with the placeholder window from ticket 01 standing in for a not-yet-built app).
- [ ] The category → app mapping is structured so that wiring in a real app later (tickets 06–12) is a matter of registering it, not restructuring the menu.
