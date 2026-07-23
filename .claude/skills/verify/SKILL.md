---
name: verify
description: Build/launch/drive recipe for verifying changes to the Kali desktop simulator in a real browser.
---

# Verifying kalei-project changes

## Launch

A dev server is often already running on port 3000 (`.next/dev/logs/next-development.log` names the PID). Reuse it — `next dev` refuses to start a second instance for this dir anyway. Otherwise `npm run dev`.

## Drive (headless browser)

No Playwright in the repo. Install `playwright-core` in the scratchpad and point it at the machine's cached chromium:

```js
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  executablePath: "/Users/romuloduarte/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell",
});
```

(Adjust the revision dir to whatever `ls ~/Library/Caches/ms-playwright` shows.)

## Gotchas

- Skip the boot splash: `context.addInitScript(() => sessionStorage.setItem("kalei:boot-splash-seen", "1"))`, and `localStorage.clear()` + reload for factory state. Persisted stores: `kalei:settings`, `kalei:window-manager`, `kalei:favorites`, `kalei:files`.
- Viewport must be desktop-sized (e.g. 1280×800) — small viewports get the "desktop only" message.
- Desktop icons open on a **single** click (KDE convention). Select via Ctrl+click / rubber-band drag from empty wallpaper.
- The Terminal app is named **Konsole** in the Application Launcher search. The launcher button is the bottom-left taskbar corner (~20,780 at 1280×800).
- `text=~` is ambiguous once a Terminal is open (matches the prompt); prefer `[data-selectable-id=...]` selectors for icons/files and `[role=menuitem]` for context-menu entries.
- Selected icons carry an inline `backgroundColor` style — `els.filter((el) => el.style.backgroundColor)` finds the current selection.

## Flows worth driving

Rubber-band on desktop and in Dolphin; Ctrl/Shift click; Delete → Trash folder contents; Restore / Empty Trash context menus; trashing the folder Dolphin is viewing (breadcrumb must jump to an ancestor); `sudo timeshift --restore` in Konsole (factory-resets `kalei:files`); reload to confirm persistence.
