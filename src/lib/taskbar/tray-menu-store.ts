import { create } from "zustand";

/** Every taskbar popover that can be open — the Application Launcher and each system-tray menu. */
export type TrayMenuId = "launcher" | "clipboard" | "wifi" | "volume" | "time";

interface TrayMenuState {
  openMenu: TrayMenuId | null;
  toggleMenu: (id: TrayMenuId) => void;
  closeMenu: (id: TrayMenuId) => void;
}

/**
 * Tracks which single taskbar popover is open at a time (Kali/KDE trays and
 * the launcher are mutually exclusive), so opening one closes any other.
 */
export const useTrayMenuStore = create<TrayMenuState>((set) => ({
  openMenu: null,
  toggleMenu: (id) => set((state) => ({ openMenu: state.openMenu === id ? null : id })),
  closeMenu: (id) => set((state) => (state.openMenu === id ? { openMenu: null } : state)),
}));
