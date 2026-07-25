import { create } from "zustand";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import { pushHistory } from "./terminal-history";

interface TerminalState {
  pendingCommand: string | null;
  setPendingCommand: (command: string | null) => void;
  /**
   * Commands the visitor has entered this session, oldest first — the source
   * for up/down-arrow recall. Kept in the store (not component state) so it
   * survives closing and reopening the Konsole window within one page load;
   * it isn't persisted, so a page reload starts a fresh session, like a real
   * terminal.
   */
  commandHistory: string[];
  pushCommand: (command: string) => void;
}

export const useTerminalStore = create<TerminalState>((set) => ({
  pendingCommand: null,
  setPendingCommand: (command) => set({ pendingCommand: command }),
  commandHistory: [],
  pushCommand: (command) =>
    set((state) => ({ commandHistory: pushHistory(state.commandHistory, command) })),
}));

/**
 * The one entry point other apps (the Desktop's icon grid) use to open
 * Terminal with a command already queued to run — mirrors
 * `openDolphinAt`/`openKateWithFile`'s role for Dolphin/Kate. TerminalApp
 * reads and clears `pendingCommand` on mount/update to actually run it.
 *
 * Only queues the command when Terminal isn't already open — otherwise a
 * second click (or a double-click, since desktop icons open on a single
 * click here) would just re-focus the live instance in a real desktop, not
 * re-run whatever command it opened with.
 */
export function openTerminalWithCommand(command: string) {
  const isAlreadyOpen = useWindowManagerStore.getState().windows.terminal.isOpen;
  if (!isAlreadyOpen) {
    useTerminalStore.getState().setPendingCommand(command);
  }
  useWindowManagerStore.getState().openWindow("terminal");
}
