/** A month on the wall, independent of any particular day in it. `month` is 0-based, as in `Date`. */
export interface YearMonth {
  year: number;
  month: number;
}

/** Column headers, Sunday-first — the week layout both en-US and pt-BR use. */
export const WEEKDAY_INITIALS = ["S", "M", "T", "W", "T", "F", "S"];
export const WEEKDAY_ABBREVIATIONS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function toYearMonth(date: Date): YearMonth {
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function isSameYearMonth(a: YearMonth, b: YearMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

/** How many days the month has — 29 in a leap February, 28 otherwise. */
export function daysInMonth({ year, month }: YearMonth): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Steps `delta` months forward (or backward, when negative), rolling the year
 * over as needed. Day-of-month never enters into it, so this can't slip the
 * way `setMonth` does on a 31st.
 */
export function addMonths({ year, month }: YearMonth, delta: number): YearMonth {
  const total = year * 12 + month + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}

/**
 * The month's cells for a 7-column grid: leading `null`s pad the row so day 1
 * lands under its weekday column, then one entry per day. The tail is left
 * short rather than padded — an unfilled last row renders as empty space
 * either way.
 */
export function buildMonthCells(yearMonth: YearMonth): (number | null)[] {
  const firstWeekday = new Date(yearMonth.year, yearMonth.month, 1).getDay();
  const cells: (number | null)[] = Array(firstWeekday).fill(null);
  for (let day = 1; day <= daysInMonth(yearMonth); day += 1) cells.push(day);
  return cells;
}

/** e.g. "July 2026" — the heading above the grid. */
export function formatMonthLabel({ year, month }: YearMonth): string {
  return new Date(year, month, 1).toLocaleDateString([], { month: "long", year: "numeric" });
}

/** e.g. "Thursday, July 23, 2026" — the full date of a single day. */
export function formatFullDate(date: Date): string {
  return date.toLocaleDateString([], {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
