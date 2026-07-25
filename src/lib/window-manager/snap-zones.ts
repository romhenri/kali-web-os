import type { Position, Size } from "./types";

export const SNAP_ZONES = [
  "top",
  "bottom",
  "left",
  "right",
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
] as const;

export type SnapZone = (typeof SNAP_ZONES)[number];

// Matches Taskbar's fixed h-10 (2.5rem = 40px at the default root font
// size), so a bottom-anchored snap never ends up hidden behind it.
const TASKBAR_HEIGHT_PX = 40;

/**
 * Halves (top/bottom/left/right, 50% of the screen) and quadrants
 * (the four corners, 25% each) a snapped window can occupy — pure pixel
 * math off the current viewport, independently testable from the store
 * and the keyboard wiring that triggers it.
 */
export function computeSnapRect(
  zone: SnapZone,
  viewportWidth: number,
  viewportHeight: number,
): { position: Position; size: Size } {
  const usableHeight = viewportHeight - TASKBAR_HEIGHT_PX;
  const halfWidth = viewportWidth / 2;
  const halfHeight = usableHeight / 2;

  switch (zone) {
    case "top":
      return { position: { x: 0, y: 0 }, size: { width: viewportWidth, height: halfHeight } };
    case "bottom":
      return {
        position: { x: 0, y: halfHeight },
        size: { width: viewportWidth, height: halfHeight },
      };
    case "left":
      return { position: { x: 0, y: 0 }, size: { width: halfWidth, height: usableHeight } };
    case "right":
      return {
        position: { x: halfWidth, y: 0 },
        size: { width: halfWidth, height: usableHeight },
      };
    case "top-left":
      return { position: { x: 0, y: 0 }, size: { width: halfWidth, height: halfHeight } };
    case "top-right":
      return { position: { x: halfWidth, y: 0 }, size: { width: halfWidth, height: halfHeight } };
    case "bottom-left":
      return {
        position: { x: 0, y: halfHeight },
        size: { width: halfWidth, height: halfHeight },
      };
    case "bottom-right":
      return {
        position: { x: halfWidth, y: halfHeight },
        size: { width: halfWidth, height: halfHeight },
      };
  }
}
