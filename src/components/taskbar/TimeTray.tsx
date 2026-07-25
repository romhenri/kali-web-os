"use client";

import { useEffect, useState } from "react";
import { ClickOutsideBackdrop } from "@/components/ClickOutsideBackdrop";
import {
  buildMonthCells,
  formatFullDate,
  toYearMonth,
  WEEKDAY_INITIALS,
} from "@/lib/calendar/month";
import { accentRgba } from "@/lib/settings/accents";
import { useTrayMenuStore } from "@/lib/taskbar/tray-menu-store";

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function TimeTray() {
  const open = useTrayMenuStore((state) => state.openMenu === "time");
  const toggleMenu = useTrayMenuStore((state) => state.toggleMenu);
  const closeMenu = useTrayMenuStore((state) => state.closeMenu);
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
    <div className="relative">
      <button
        type="button"
        onClick={() => toggleMenu("time")}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Date and time"
        title="Date and time"
        className="flex h-6 items-center rounded px-1.5 text-sm font-bold tabular-nums text-cyan-100 hover:bg-white/10"
      >
        {now ? formatTime(now) : ""}
      </button>

      {open && now && (
        <>
          <ClickOutsideBackdrop label="Close date" onClose={() => closeMenu("time")} />
          <div
            role="menu"
            className="absolute bottom-full right-0 z-50 mb-2 w-64 rounded border border-black/30 bg-[#292c37] p-3 text-xs text-cyan-100 shadow-xl"
          >
            <p className="mb-2 font-medium">{formatFullDate(now)}</p>
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {WEEKDAY_INITIALS.map((label, index) => (
                <span key={index} className="text-cyan-100/40">
                  {label}
                </span>
              ))}
              {buildMonthCells(toYearMonth(now)).map((day, index) => (
                <span
                  key={index}
                  style={day === now.getDate() ? { backgroundColor: accentRgba(0.3) } : undefined}
                  className={`rounded-full py-0.5 ${
                    day === now.getDate() ? "font-semibold text-cyan-50" : "text-cyan-100/70"
                  }`}
                >
                  {day ?? ""}
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
