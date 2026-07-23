import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

/** Generic document-and-pencil abstraction — not a redraw of KDE Kate's logo. */
export function KateIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile {...props}>
      <rect x="7" y="6" width="8" height="12" rx="1" stroke="#22d3ee" strokeWidth="1.4" />
      <path d="M9 9.5h4M9 12h4M9 14.5h2.5" stroke="#22d3ee" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M15.5 15.5 18.5 18.5" stroke="#22d3ee" strokeWidth="1.4" strokeLinecap="round" />
    </IconTile>
  );
}
