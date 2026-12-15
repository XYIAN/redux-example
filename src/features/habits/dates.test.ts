import { afterEach, describe, expect, it } from "vitest";
import {
  isDateKey,
  toDateKey,
  toDayNumber,
  toPeriodNumber,
  toWeekNumber,
} from "./dates";

// Node re-reads process.env.TZ on assignment, so each test can pick a zone.
const originalTz = process.env.TZ;
afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe("toDateKey", () => {
  it("formats with zero padded month and day", () => {
    expect(toDateKey(new Date(2026, 0, 5, 12))).toBe("2026-01-05");
  });

  it("uses the local calendar day east of UTC", () => {
    process.env.TZ = "Pacific/Auckland";
    // 11:30 UTC on 1 March is 00:30 on 2 March in Auckland (UTC+13).
    const instant = new Date("2026-03-01T11:30:00Z");
    expect(instant.toISOString().slice(0, 10)).toBe("2026-03-01");
    expect(toDateKey(instant)).toBe("2026-03-02");
  });

  it("uses the local calendar day west of UTC", () => {
    process.env.TZ = "America/Los_Angeles";
    // 05:00 UTC on 15 June is 22:00 on 14 June in Los Angeles (UTC-7).
    const instant = new Date("2026-06-15T05:00:00Z");
    expect(instant.toISOString().slice(0, 10)).toBe("2026-06-15");
    expect(toDateKey(instant)).toBe("2026-06-14");
  });
});

describe("isDateKey", () => {
  it.each(["2026-12-14", "2024-02-29"])("accepts %s", (value) => {
    expect(isDateKey(value)).toBe(true);
  });

  it.each([
    "2026-02-30",
    "2025-02-29",
    "2026-13-01",
    "2026-1-1",
    "2026-12-14T00:00:00Z",
    "",
    20261214,
    null,
    undefined,
  ])("rejects %j", (value) => {
    expect(isDateKey(value)).toBe(false);
  });
});

describe("toDayNumber", () => {
  it("counts whole days from the Unix epoch", () => {
    expect(toDayNumber("1970-01-01")).toBe(0);
    expect(toDayNumber("1970-01-02")).toBe(1);
  });

  it("is unaffected by daylight-saving transitions", () => {
    process.env.TZ = "America/New_York";
    // US clocks spring forward on 8 March 2026 and fall back on 1 November.
    expect(toDayNumber("2026-03-09") - toDayNumber("2026-03-08")).toBe(1);
    expect(toDayNumber("2026-11-02") - toDayNumber("2026-11-01")).toBe(1);
  });
});

describe("toWeekNumber", () => {
  const week = (key: string) => toWeekNumber(toDayNumber(key));

  it("treats Monday to Sunday as one week", () => {
    // 14 December 2026 is a Monday.
    expect(week("2026-12-14")).toBe(week("2026-12-20"));
    expect(week("2026-12-21")).toBe(week("2026-12-14") + 1);
    expect(week("2026-12-13")).toBe(week("2026-12-14") - 1);
  });

  it("handles weeks that span a year boundary", () => {
    // 29 December 2025 (Monday) to 4 January 2026 (Sunday).
    expect(week("2025-12-29")).toBe(week("2026-01-04"));
  });
});

describe("toPeriodNumber", () => {
  it("uses the day for daily habits", () => {
    expect(toPeriodNumber("2026-12-15", "daily")).toBe(
      toDayNumber("2026-12-15"),
    );
    expect(toPeriodNumber("2026-12-15", "daily")).not.toBe(
      toPeriodNumber("2026-12-14", "daily"),
    );
  });

  it("uses the ISO week for weekly habits", () => {
    expect(toPeriodNumber("2026-12-15", "weekly")).toBe(
      toPeriodNumber("2026-12-14", "weekly"),
    );
    expect(toPeriodNumber("2026-12-21", "weekly")).toBe(
      toPeriodNumber("2026-12-14", "weekly") + 1,
    );
  });
});
