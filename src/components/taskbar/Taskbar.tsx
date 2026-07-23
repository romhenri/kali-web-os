"use client";

import type { ReactNode } from "react";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import { APP_DEFINITIONS } from "@/lib/apps/registry";
import { ALL_APP_IDS } from "@/lib/window-manager/types";
import { SystemTray } from "./SystemTray";
import { TaskbarEntry } from "./TaskbarEntry";

interface TaskbarProps {
  launcherSlot: ReactNode;
}

export function Taskbar({ launcherSlot }: TaskbarProps) {
  const windows = useWindowManagerStore((state) => state.windows);
  const openApps = APP_DEFINITIONS.filter((app) => windows[app.id].isOpen);
  const hasOpenApps = openApps.length > 0;

  function toggleShowDesktop() {
    const store = useWindowManagerStore.getState();
    const currentlyVisible = ALL_APP_IDS.filter(
      (id) => store.windows[id].isOpen && !store.windows[id].isMinimized,
    );

    if (currentlyVisible.length > 0) {
      currentlyVisible.forEach((id) => store.minimizeWindow(id));
    } else {
      openApps.forEach((app) => store.focusWindow(app.id));
    }
  }

  return (
    <div className="absolute right-0 bottom-0 left-0 z-40 flex h-10 items-center justify-between border-t border-cyan-400/20 bg-[#111319]/95 px-2 backdrop-blur">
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
          className="h-6 w-3 rounded-sm border border-cyan-400/30 hover:bg-white/10 disabled:opacity-30"
        />
        <SystemTray />
      </div>
    </div>
  );
}
