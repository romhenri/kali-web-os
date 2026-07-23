# 01 — Window manager core + Window shell

**What to build:** A global window-manager store and a generic, reusable `Window` component that every future app will render inside. Demonstrated end-to-end with one placeholder window: a visitor can open it, drag it by its title bar, resize it from its edges, minimize it to (a stub) taskbar state, maximize/restore it, close it, and refocus it above other windows. Reloading the page restores whatever windows were open, at whatever position/size/minimized/maximized state they were in.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] Zustand store keyed by app identifier; each entry tracks open/minimized/maximized flags, position, size, and focus/z-order.
- [ ] Store actions: open (creates with default geometry, or focuses/restores if already open — never duplicates), close, focus, minimize, maximize/restore (restore returns to pre-maximize geometry), move, resize.
- [ ] Store state persists to `localStorage` and correctly rehydrates on load (open apps, geometry, minimized/maximized flags, focus order).
- [ ] Generic `Window` component: title bar with icon and title, minimize/maximize/close buttons styled as thin-border squares (Breeze-style), draggable by title bar, resizable from edges/corners, renders arbitrary children as its content.
- [ ] One placeholder window (trigger can be a temporary button/icon) exercises the full lifecycle: open, drag, resize, minimize, maximize, restore, close, refocus.
- [ ] Pressing Escape closes the currently focused window.
- [ ] Keyboard focus can move between open windows.
- [ ] Windows mount their content lazily — only when opened, not eagerly.
- [ ] Unit tests cover the store's public actions and resulting state (open/close/focus/minimize/maximize-restore/move/resize/persistence-rehydration), per the scenarios listed in the spec's Testing Decisions section — no DOM rendering, no mocking of `react-rnd`/Framer Motion.
