/**
 * Pure selection logic shared by every KDE-style icon surface (the desktop
 * grid and Dolphin's file view): Ctrl+click toggling, Shift+click ranges,
 * rubber-band hit-testing, and grid arrow-key movement. Kept free of React
 * and DOM types so it's independently testable — the surfaces feed it ids
 * and rects and render whatever it returns.
 */

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export type ArrowKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight";

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((existing) => existing !== id) : [...ids, id];
}

/**
 * The Shift+click range: every id between the anchor (the last plainly
 * clicked item) and the target, inclusive, in surface order. With no usable
 * anchor the range collapses to the target alone.
 */
export function rangeBetween(
  orderedIds: string[],
  anchorId: string | null,
  targetId: string,
): string[] {
  const anchorIndex = anchorId === null ? -1 : orderedIds.indexOf(anchorId);
  const targetIndex = orderedIds.indexOf(targetId);
  if (anchorIndex === -1 || targetIndex === -1) return [targetId];
  const start = Math.min(anchorIndex, targetIndex);
  const end = Math.max(anchorIndex, targetIndex);
  return orderedIds.slice(start, end + 1);
}

/** The rubber band's rect for a drag between two corners, whichever direction it went. */
export function normalizedRect(a: Point, b: Point): Rect {
  return {
    left: Math.min(a.x, b.x),
    top: Math.min(a.y, b.y),
    right: Math.max(a.x, b.x),
    bottom: Math.max(a.y, b.y),
  };
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;
}

export function idsIntersectingBand(items: { id: string; rect: Rect }[], band: Rect): string[] {
  return items.filter((item) => rectsIntersect(item.rect, band)).map((item) => item.id);
}

/**
 * Arrow-key movement over a row-major grid `columns` wide: left/right step
 * one item, up/down step a whole row, and the selection stays put rather
 * than wrapping when a step would leave the grid.
 */
export function arrowTarget(
  orderedIds: string[],
  currentId: string | null,
  key: ArrowKey,
  columns: number,
): string | null {
  if (orderedIds.length === 0) return null;
  const currentIndex = currentId === null ? -1 : orderedIds.indexOf(currentId);
  if (currentIndex === -1) return orderedIds[0];

  const step =
    key === "ArrowLeft" ? -1 : key === "ArrowRight" ? 1 : key === "ArrowUp" ? -columns : columns;
  const nextIndex = currentIndex + step;
  if (nextIndex < 0 || nextIndex >= orderedIds.length) return orderedIds[currentIndex];
  return orderedIds[nextIndex];
}
