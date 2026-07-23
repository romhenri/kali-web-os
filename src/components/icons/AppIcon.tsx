import { resolveIcon, type IconId } from "@/lib/icons/registry";

interface AppIconProps {
  id: IconId;
  className?: string;
}

export function AppIcon({ id, className }: AppIconProps) {
  const entry = resolveIcon(id);

  if (entry.kind === "asset") {
    // eslint-disable-next-line @next/next/no-img-element -- decorative desktop icon, not a content image
    return <img src={entry.src} alt={entry.alt} width={24} height={24} className={className} />;
  }

  const { Component } = entry;
  return <Component className={className} />;
}
