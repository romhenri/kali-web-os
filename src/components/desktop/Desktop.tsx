"use client";

import { useEffect, useState } from "react";
import { BootSplash } from "@/components/boot-splash/BootSplash";
import { ApplicationLauncher } from "@/components/launcher/ApplicationLauncher";
import { Taskbar } from "@/components/taskbar/Taskbar";
import { WindowManagerHydration } from "@/components/window-manager/WindowManagerHydration";
import { WindowManagerKeyboard } from "@/components/window-manager/WindowManagerKeyboard";
import { WindowsLayer } from "@/components/window-manager/WindowsLayer";
import type { SiteContent } from "@/lib/content/types";
import { DesktopIconGrid } from "./DesktopIconGrid";
import { Wallpaper } from "./Wallpaper";

const BOOT_SPLASH_SESSION_KEY = "kalei:boot-splash-seen";

interface DesktopProps {
  content: SiteContent;
}

export function Desktop({ content }: DesktopProps) {
  // null = "haven't checked sessionStorage yet" — keeps the server render and
  // the client's very first render identical (both show nothing) so there's
  // no hydration mismatch; the real answer only exists client-side anyway.
  const [showSplash, setShowSplash] = useState<boolean | null>(null);

  useEffect(() => {
    // Reading sessionStorage (an external system) is exactly what an effect
    // is for; it can only happen client-side, which is why it isn't done
    // during render (that would desync the server/client first paint).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowSplash(sessionStorage.getItem(BOOT_SPLASH_SESSION_KEY) !== "1");
  }, []);

  function completeBoot() {
    sessionStorage.setItem(BOOT_SPLASH_SESSION_KEY, "1");
    setShowSplash(false);
  }

  if (showSplash === null) return null;
  if (showSplash) return <BootSplash onComplete={completeBoot} />;

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <Wallpaper />
      <WindowManagerHydration />
      <WindowManagerKeyboard />
      <DesktopIconGrid />
      <WindowsLayer content={content} />
      <Taskbar launcherSlot={<ApplicationLauncher />} />
    </div>
  );
}
