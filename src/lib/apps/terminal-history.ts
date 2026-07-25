/**
 * Session command history for the Terminal and the up/down-arrow navigation
 * over it. Kept as pure functions — the store only holds the array — so recall
 * behaviour is testable without a store or a rendered input.
 *
 * A navigation `index` is a position in `history`, or `null` when the caller is
 * on the live line being typed. Up walks toward older commands, down toward
 * newer, and stepping past the newest command returns to the live line.
 */

/** Cap on retained entries, like a real shell's HISTSIZE. */
export const HISTORY_LIMIT = 100;

/**
 * Record a submitted command. Blank lines and an immediate repeat of the last
 * command are dropped (the courtesy a shell's `ignoredups` extends), and the
 * list is capped to the most recent `HISTORY_LIMIT` entries.
 */
export function pushHistory(history: string[], command: string): string[] {
  const trimmed = command.trim();
  if (trimmed === "" || history[history.length - 1] === trimmed) return history;
  return [...history, trimmed].slice(-HISTORY_LIMIT);
}

/** Where ArrowUp moves from `index`: older, or the newest entry from the live line. */
export function historyUp(history: string[], index: number | null): number | null {
  if (history.length === 0) return null;
  if (index === null) return history.length - 1;
  return Math.max(0, index - 1);
}

/** Where ArrowDown moves from `index`: newer, or back to the live line (`null`). */
export function historyDown(history: string[], index: number | null): number | null {
  if (index === null || index >= history.length - 1) return null;
  return index + 1;
}
