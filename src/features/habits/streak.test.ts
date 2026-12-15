import { describe, expect, it } from "vitest";
import { calculateStreak, formatStreak } from "./streak";

// 2026-12-16 is a Wednesday.
const TODAY = "2026-12-16";

describe("calculateStreak (daily)", () => {
  it("is 0 with no completions", () => {
    expect(calculateStreak([], "daily", TODAY)).toBe(0);
  });

  it("counts consecutive days ending today", () => {
    expect(
      calculateStreak(
        ["2026-12-14", "2026-12-15", "2026-12-16"],
        "daily",
        TODAY,
      ),
    ).toBe(3);
  });

  it("keeps yesterday's streak alive until today is over", () => {
    expect(calculateStreak(["2026-12-14", "2026-12-15"], "daily", TODAY)).toBe(
      2,
    );
  });

  it("resets after a missed day", () => {
    expect(calculateStreak(["2026-12-13", "2026-12-14"], "daily", TODAY)).toBe(
      0,
    );
  });

  it("stops counting at the first gap", () => {
    expect(
      calculateStreak(
        ["2026-12-10", "2026-12-11", "2026-12-13", "2026-12-15", "2026-12-16"],
        "daily",
        TODAY,
      ),
    ).toBe(2);
  });

  it("does not depend on input order or duplicates", () => {
    expect(
      calculateStreak(
        ["2026-12-16", "2026-12-15", "2026-12-16"],
        "daily",
        TODAY,
      ),
    ).toBe(2);
  });

  it("ignores dates after today", () => {
    expect(
      calculateStreak(
        ["2026-12-16", "2026-12-17", "2026-12-18"],
        "daily",
        TODAY,
      ),
    ).toBe(1);
  });

  it("counts across month and year boundaries", () => {
    expect(
      calculateStreak(
        ["2026-12-30", "2026-12-31", "2027-01-01"],
        "daily",
        "2027-01-01",
      ),
    ).toBe(3);
  });

  it("counts across a daylight-saving change", () => {
    expect(
      calculateStreak(
        ["2026-03-07", "2026-03-08", "2026-03-09"],
        "daily",
        "2026-03-09",
      ),
    ).toBe(3);
  });
});

describe("calculateStreak (weekly)", () => {
  it("counts one completion per ISO week, regardless of weekday", () => {
    // Weeks starting Mon 30 Nov, 7 Dec and 14 Dec.
    expect(
      calculateStreak(
        ["2026-11-30", "2026-12-13", "2026-12-14"],
        "weekly",
        TODAY,
      ),
    ).toBe(3);
  });

  it("counts multiple completions in a week once", () => {
    expect(
      calculateStreak(
        ["2026-12-14", "2026-12-15", "2026-12-16"],
        "weekly",
        TODAY,
      ),
    ).toBe(1);
  });

  it("keeps last week's streak alive during the current week", () => {
    expect(calculateStreak(["2026-12-01", "2026-12-08"], "weekly", TODAY)).toBe(
      2,
    );
  });

  it("resets after a missed week", () => {
    expect(calculateStreak(["2026-11-30", "2026-12-02"], "weekly", TODAY)).toBe(
      0,
    );
  });

  it("treats Sunday as the end of the week", () => {
    // Sunday 13 Dec and Monday 14 Dec are in consecutive weeks.
    expect(
      calculateStreak(["2026-12-13", "2026-12-14"], "weekly", "2026-12-14"),
    ).toBe(2);
  });
});

describe("formatStreak", () => {
  it.each([
    [0, "daily", "No streak yet"],
    [1, "daily", "1 day in a row"],
    [5, "daily", "5 days in a row"],
    [1, "weekly", "1 week in a row"],
    [3, "weekly", "3 weeks in a row"],
  ] as const)("formats %i %s as %j", (streak, frequency, expected) => {
    expect(formatStreak(streak, frequency)).toBe(expected);
  });
});
