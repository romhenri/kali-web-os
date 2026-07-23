import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

/** Generic globe/browser abstraction — not a redraw of the Firefox fox mark. */
export function FirefoxIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile {...props}>
      <circle cx="12" cy="12" r="5.5" stroke="#22d3ee" strokeWidth="1.6" />
      <ellipse cx="12" cy="12" rx="5.5" ry="2.2" stroke="#22d3ee" strokeWidth="1.2" />
      <path d="M12 6.5v11" stroke="#22d3ee" strokeWidth="1.2" />
    </IconTile>
  );
}
