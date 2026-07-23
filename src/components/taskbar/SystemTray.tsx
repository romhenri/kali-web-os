"use client";

import { useEffect, useState } from "react";

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function SystemTray() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // The clock reads the platform clock (an external system); it can only
    // be known client-side, so the initial render intentionally shows blank.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-3 px-3 text-xs text-cyan-100/80">
      {/* Decorative only — no real volume/network/battery state to read in a browser tab. */}
      <span aria-hidden title="Volume">
        🔊
      </span>
      <span aria-hidden title="Wi-Fi">
        📶
      </span>
      <span aria-hidden title="Battery">
        🔋
      </span>
      <span className="tabular-nums">{now ? formatTime(now) : ""}</span>
    </div>
  );
}
