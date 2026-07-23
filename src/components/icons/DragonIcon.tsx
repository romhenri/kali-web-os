import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

/**
 * Original, abstract serpentine silhouette used as the launcher's accent —
 * deliberately not a trace of Kali's specific dragon mark (see the trademark
 * caveat recorded for the icon theme in ticket 02 / SPEC.md).
 */
export function DragonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile tileClassName="fill-[#1a1a2e] stroke-cyan-400/50" {...props}>
      <path
        d="M6 16c1.5-3 2-6.5 4.5-8 1.5-1 3.2-.6 3.6.6.4 1.1-.5 2-1.6 1.7-.9-.2-1 .9-.1 1.3 2 .9 3.8-.4 5.1-2.1"
        stroke="#22d3ee"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx="17.3" cy="8.4" r="0.9" fill="#22d3ee" />
    </IconTile>
  );
}
