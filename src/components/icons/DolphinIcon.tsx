import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

/** Generic file-drawer abstraction — not a redraw of KDE Dolphin's mascot. */
export function DolphinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile {...props}>
      <rect x="6" y="7" width="12" height="10" rx="1.2" stroke="#22d3ee" strokeWidth="1.6" />
      <path d="M6 11h12" stroke="#22d3ee" strokeWidth="1.2" />
      <path d="M10 9V7M14 9V7" stroke="#22d3ee" strokeWidth="1.2" strokeLinecap="round" />
    </IconTile>
  );
}
