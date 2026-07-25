import { create } from "zustand";

export const MAX_CLIPBOARD_ITEMS = 3;

export interface ClipboardState {
  items: string[];
  addItem: (text: string) => void;
}

/**
 * A simulated desktop clipboard, not the real browser clipboard — populated
 * by capturing native `copy` events anywhere in the app (see
 * ClipboardCapture) rather than by reading `navigator.clipboard`, so opening
 * the tray icon never triggers a permission prompt. Session-only by design:
 * it isn't persisted, matching how a real clipboard resets on reboot.
 */
export const useClipboardStore = create<ClipboardState>()((set) => ({
  items: [],
  addItem: (text) =>
    set((state) => ({
      items: [text, ...state.items.filter((item) => item !== text)].slice(
        0,
        MAX_CLIPBOARD_ITEMS,
      ),
    })),
}));
