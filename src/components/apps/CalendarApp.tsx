"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import {
  addMonths,
  buildMonthCells,
  formatFullDate,
  formatMonthLabel,
  isSameYearMonth,
  toYearMonth,
  WEEKDAY_ABBREVIATIONS,
  type YearMonth,
} from "@/lib/calendar/month";
import { accentRgba } from "@/lib/settings/accents";

export function CalendarApp() {
  // Today comes from the platform clock, which only exists client-side — the
  // first render deliberately shows nothing rather than server-rendering a
  // date the browser would then disagree with (same approach as TimeTray).
  const [today, setToday] = useState<Date | null>(null);
  const [viewing, setViewing] = useState<YearMonth | null>(null);
  const [selected, setSelected] = useState<Date | null>(null);

  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(now);
    setViewing(toYearMonth(now));
    setSelected(now);
  }, []);

  if (!today || !viewing || !selected) {
    return <div className="h-full bg-[#0d1117]" />;
  }

  const cells = buildMonthCells(viewing);
  const todayYearMonth = toYearMonth(today);

  function goToToday() {
    const now = new Date();
    setToday(now);
    setViewing(toYearMonth(now));
    setSelected(now);
  }

  return (
    <div className="flex h-full flex-col bg-[#0d1117] p-3 text-sm text-cyan-50">
      <div className="mb-2 flex items-center gap-2">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setViewing(addMonths(viewing, -1))}
          className="rounded p-1 hover:bg-white/10"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h2 className="flex-1 text-center font-medium">{formatMonthLabel(viewing)}</h2>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setViewing(addMonths(viewing, 1))}
          className="rounded p-1 hover:bg-white/10"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={goToToday}
          className="rounded px-2 py-1 text-xs text-cyan-100/70 hover:bg-white/10"
        >
          Today
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-cyan-100/40">
        {WEEKDAY_ABBREVIATIONS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="mt-1 grid min-h-0 flex-1 auto-rows-fr grid-cols-7 gap-1 text-center">
        {cells.map((day, index) => {
          if (day === null) return <span key={index} />;

          const isToday = isSameYearMonth(viewing, todayYearMonth) && day === today.getDate();
          const isSelected =
            isSameYearMonth(viewing, toYearMonth(selected)) && day === selected.getDate();

          return (
            <button
              key={index}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelected(new Date(viewing.year, viewing.month, day))}
              className={`rounded tabular-nums hover:bg-white/10 ${
                isToday ? "font-semibold text-cyan-50" : "text-cyan-100/70"
              }`}
              style={{
                // Today is filled in; the day you picked is merely outlined, so
                // the two read differently when they aren't the same date.
                backgroundColor: isToday ? accentRgba(0.3) : undefined,
                outline: isSelected ? `1px solid ${accentRgba(0.7)}` : undefined,
              }}
            >
              {day}
            </button>
          );
        })}
      </div>

      <p className="mt-2 border-t border-white/10 pt-2 text-xs text-cyan-100/60">
        {formatFullDate(selected)}
      </p>
    </div>
  );
}
