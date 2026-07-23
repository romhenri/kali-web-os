import type { SVGProps } from "react";
import { IconTile } from "./IconTile";

export function SettingsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconTile {...props}>
      <circle cx="12" cy="12" r="2.6" stroke="#22d3ee" strokeWidth="1.4" />
      <path
        d="M12 6.2v1.6M12 16.2v1.6M6.2 12h1.6M16.2 12h1.6M8 8l1.1 1.1M14.9 14.9 16 16M16 8l-1.1 1.1M9.1 14.9 8 16"
        stroke="#22d3ee"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </IconTile>
  );
}
