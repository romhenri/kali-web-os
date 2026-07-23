import type { SVGProps } from "react";

interface IconTileProps extends SVGProps<SVGSVGElement> {
  children: React.ReactNode;
  tileClassName?: string;
}

/**
 * Shared chrome for the generated app-icon set: a rounded dark tile with a
 * glyph drawn on top, in the cyan-on-near-black Breeze Dark palette.
 */
export function IconTile({ children, tileClassName, ...svgProps }: IconTileProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...svgProps}
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="5"
        className={tileClassName ?? "fill-[#1a1a2e] stroke-cyan-400/30"}
        strokeWidth="1"
      />
      {children}
    </svg>
  );
}
