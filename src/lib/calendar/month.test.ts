import { describe, expect, it } from "vitest";
import {
  addMonths,
  buildMonthCells,
  daysInMonth,
  formatMonthLabel,
  isSameYearMonth,
  toYearMonth,
  WEEKDAY_INITIALS,
} from "./month";

describe("daysInMonth", () => {
  it("knows the length of each kind of month", () => {
    expect(daysInMonth({ year: 2026, month: 0 })).toBe(31);
    expect(daysInMonth({ year: 2026, month: 3 })).toBe(30);
    expect(daysInMonth({ year: 2026, month: 1 })).toBe(28);
  });

  it("gives February its leap day", () => {
    expect(daysInMonth({ year: 2024, month: 1 })).toBe(29);
    expect(daysInMonth({ year: 2000, month: 1 })).toBe(29);
    expect(daysInMonth({ year: 1900, month: 1 })).toBe(28);
  });
});

describe("addMonths", () => {
  it("steps within a year", () => {
    expect(addMonths({ year: 2026, month: 5 }, 2)).toEqual({ year: 2026, month: 7 });
    expect(addMonths({ year: 2026, month: 5 }, -2)).toEqual({ year: 2026, month: 3 });
  });

  it("rolls the year over in both directions", () => {
    expect(addMonths({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(addMonths({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
    expect(addMonths({ year: 2026, month: 6 }, 12)).toEqual({ year: 2027, month: 6 });
    expect(addMonths({ year: 2026, month: 6 }, -18)).toEqual({ year: 2025, month: 0 });
  });

  it("is reversible, so paging back and forth lands where it started", () => {
    const start = { year: 2026, month: 6 };
    expect(addMonths(addMonths(start, 7), -7)).toEqual(start);
  });
});

describe("buildMonthCells", () => {
  it("pads the first row so day 1 sits under its weekday", () => {
    // 1 July 2026 is a Wednesday — three blanks (Sun, Mon, Tue) precede it.
    const cells = buildMonthCells({ year: 2026, month: 6 });
    expect(cells.slice(0, 4)).toEqual([null, null, null, 1]);
  });

  it("needs no padding when the month opens on a Sunday", () => {
    // 1 February 2026 is a Sunday.
    expect(buildMonthCells({ year: 2026, month: 1 })[0]).toBe(1);
  });

  it("holds every day of the month, in order, after the padding", () => {
    const cells = buildMonthCells({ year: 2024, month: 1 });
    const days = cells.filter((cell) => cell !== null);
    expect(days).toEqual(Array.from({ length: 29 }, (_, index) => index + 1));
  });

  it("lands each day in the column its weekday header names", () => {
    const yearMonth = { year: 2026, month: 6 };
    buildMonthCells(yearMonth).forEach((day, index) => {
      if (day === null) return;
      const weekday = new Date(yearMonth.year, yearMonth.month, day).getDay();
      expect(index % 7).toBe(weekday);
      expect(WEEKDAY_INITIALS[index % 7]).toBe(WEEKDAY_INITIALS[weekday]);
    });
  });
});

describe("toYearMonth / isSameYearMonth", () => {
  it("reads the month a date falls in", () => {
    expect(toYearMonth(new Date(2026, 6, 23))).toEqual({ year: 2026, month: 6 });
  });

  it("separates the same month in different years", () => {
    expect(isSameYearMonth({ year: 2026, month: 6 }, { year: 2026, month: 6 })).toBe(true);
    expect(isSameYearMonth({ year: 2026, month: 6 }, { year: 2025, month: 6 })).toBe(false);
    expect(isSameYearMonth({ year: 2026, month: 6 }, { year: 2026, month: 7 })).toBe(false);
  });
});

describe("formatMonthLabel", () => {
  it("names the month and its year", () => {
    expect(formatMonthLabel({ year: 2026, month: 6 })).toMatch(/2026/);
    expect(formatMonthLabel({ year: 2026, month: 6 })).not.toBe(
      formatMonthLabel({ year: 2026, month: 7 }),
    );
  });
});
