import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

/** Generic signal/waveform abstraction — not a redraw of the Wireshark shark-fin mark. */
export function WiresharkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile {...props}>
      <path
        d="M5 13h2.5l1.5-4 2 8 1.5-5.5 1.2 3 1.3-1.5H19"
        stroke="#22d3ee"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </IconTile>
  );
}
