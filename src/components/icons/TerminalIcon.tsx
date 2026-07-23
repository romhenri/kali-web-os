import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

export function TerminalIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile {...props}>
      <path
        d="M6 8.5 10 12l-4 3.5"
        stroke="#22d3ee"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 15.5h6" stroke="#22d3ee" strokeWidth="1.6" strokeLinecap="round" />
    </IconTile>
  );
}
