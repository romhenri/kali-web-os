import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

/** Generic crosshair/target abstraction — not a redraw of the Metasploit mascot. */
export function MetasploitIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile {...props}>
      <circle cx="12" cy="12" r="5" stroke="#22d3ee" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="1.4" fill="#22d3ee" />
      <path d="M12 5.5v2.2M12 16.3v2.2M5.5 12h2.2M16.3 12h2.2" stroke="#22d3ee" strokeWidth="1.4" strokeLinecap="round" />
    </IconTile>
  );
}
