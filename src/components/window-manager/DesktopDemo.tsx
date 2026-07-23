"use client";

import { AppIcon } from "@/components/icons";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import { Window } from "./Window";
import { WindowManagerHydration } from "./WindowManagerHydration";
import { WindowManagerKeyboard } from "./WindowManagerKeyboard";

export function DesktopDemo() {
  const openWindow = useWindowManagerStore((state) => state.openWindow);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#0d1117]">
      <WindowManagerHydration />
      <WindowManagerKeyboard />
      <button
        type="button"
        onClick={() => openWindow("placeholder")}
        className="absolute top-4 left-4 z-0 flex items-center gap-2 rounded border border-cyan-400/40 bg-[#1a1a2e] px-3 py-1.5 text-sm text-cyan-100 hover:bg-[#232345]"
      >
        <AppIcon id="placeholder" className="h-4 w-4" />
        Open placeholder window
      </button>

      <Window
        appId="placeholder"
        title="Placeholder"
        icon={<AppIcon id="placeholder" className="h-4 w-4" />}
      >
        <div className="flex flex-col gap-3 p-4 text-sm">
          <p>
            This is the window-manager foundation ticket&apos;s placeholder
            content — drag, resize, minimize, maximize and close this window,
            then reload the page to see it persist.
          </p>
          <p className="flex items-center gap-2 text-cyan-300/80">
            <AppIcon id="home" className="h-6 w-6" />
            Real Vibrancy-Kali-Dark icon (ticket 02), rendered end-to-end.
          </p>
        </div>
      </Window>
    </div>
  );
}
