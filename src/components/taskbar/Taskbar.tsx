"use client";

import { useState, type ReactNode } from "react";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import { APP_DEFINITIONS } from "@/lib/apps/registry";
import { accentRgba } from "@/lib/settings/accents";
import type { AppId } from "@/lib/window-manager/types";
import { SystemTray } from "./SystemTray";
import { TaskbarEntry } from "./TaskbarEntry";

interface TaskbarProps {
  launcherSlot: ReactNode;
}

export function Taskbar({ launcherSlot }: TaskbarProps) {
  const windows = useWindowManagerStore((state) => state.windows);
  const openApps = APP_DEFINITIONS.filter((app) => windows[app.id].isOpen);
  const hasOpenApps = openApps.length > 0;

  // Tracks exactly which windows THIS toggle minimized, so restoring only
  // brings those back — not every open window (which could wrongly un-minimize
  // ones the visitor had already minimized by hand before pressing this).
  const [hiddenByShowDesktop, setHiddenByShowDesktop] = useState<AppId[]>([]);

  function toggleShowDesktop() {
    const store = useWindowManagerStore.getState();

    if (hiddenByShowDesktop.length > 0) {
      hiddenByShowDesktop.forEach((id) => store.focusWindow(id));
      setHiddenByShowDesktop([]);
      return;
    }

    const currentlyVisible = openApps
      .map((app) => app.id)
      .filter((id) => !store.windows[id].isMinimized);
    currentlyVisible.forEach((id) => store.minimizeWindow(id));
    setHiddenByShowDesktop(currentlyVisible);
  }

  return (
    <div
      style={{ borderTopColor: accentRgba(0.2) }}
      // z-index here creates a stacking context, so it caps every descendant
      // (including the Application Launcher menu) at this layer no matter
      // what z-index they set individually. The window-manager store keeps
      // window z-indexes compacted into a dense 1..N range (N = open windows),
      // so they can never climb into this layer — guaranteeing the taskbar and
      // its launcher always render above every window.
      className="absolute right-0 bottom-0 left-0 z-[1000] flex h-10 items-center justify-between border-t bg-[#111319]/95 px-2 backdrop-blur"
    >
      <div className="flex items-center gap-2">
        {launcherSlot}
        <div className="flex items-center gap-1">
          {openApps.map((app) => (
            <TaskbarEntry key={app.id} app={app} />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleShowDesktop}
          disabled={!hasOpenApps}
          aria-label="Show Desktop"
          title="Show Desktop"
          style={{ borderColor: accentRgba(0.3) }}
          className="h-6 w-3 rounded-sm border hover:bg-white/10 disabled:opacity-30"
        />
        <SystemTray />
      </div>
    </div>
  );
}
