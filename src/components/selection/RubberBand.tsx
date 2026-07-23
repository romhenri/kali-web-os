"use client";

import { accentRgba } from "@/lib/settings/accents";
import type { Rect } from "@/lib/selection/selection";

/**
 * The translucent accent-colored marquee drawn while rubber-band selecting.
 * Positioned in its surface's local coordinates, so the surface container
 * must be `position: relative`.
 */
export function RubberBand({ band }: { band: Rect | null }) {
  if (!band) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-10 border"
      style={{
        left: band.left,
        top: band.top,
        width: band.right - band.left,
        height: band.bottom - band.top,
        borderColor: accentRgba(0.8),
        backgroundColor: accentRgba(0.15),
      }}
    />
  );
}
