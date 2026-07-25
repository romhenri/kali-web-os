"use client";

import { useState } from "react";
import { AppIcon } from "@/components/icons";
import { accentRgba } from "@/lib/settings/accents";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import type { AppDefinition } from "@/lib/apps/registry";

interface TaskbarEntryProps {
  app: AppDefinition;
}

export function TaskbarEntry({ app }: TaskbarEntryProps) {
  const [hovered, setHovered] = useState(false);
  const isFocused = useWindowManagerStore((state) => state.focusedAppId === app.id);
  const focusWindow = useWindowManagerStore((state) => state.focusWindow);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {hovered && (
        <div className="absolute bottom-full left-1/2 mb-2 w-40 -translate-x-1/2 rounded border border-black/30 bg-[#292c37] p-2 text-xs text-cyan-100 shadow-xl">
          <div className="flex items-center gap-2">
            <AppIcon id={app.icon} className="h-6 w-6" />
            <span className="truncate">{app.title}</span>
          </div>
          <div className="mt-1 aspect-video rounded bg-[#22252e]" />
        </div>
      )}
      <button
        type="button"
        onClick={() => focusWindow(app.id)}
        style={isFocused ? { backgroundColor: accentRgba(0.15) } : undefined}
        className="flex items-center gap-2 rounded px-2 py-1 text-xs text-cyan-100 hover:bg-white/10"
      >
        <AppIcon id={app.icon} className="h-6 w-6" />
        <span className="max-w-32 truncate">{app.title}</span>
      </button>
    </div>
  );
}
