import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

export function PlaceholderIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile {...props}>
      <rect x="8" y="8" width="8" height="8" rx="1.5" stroke="#22d3ee" strokeWidth="1.4" />
    </IconTile>
  );
}
