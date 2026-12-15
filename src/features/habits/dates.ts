import type { Frequency } from "./habitsSlice";

/**
 * Calendar dates are stored as local "YYYY-MM-DD" keys rather than ISO
 * timestamps. A habit completed at 11pm in Los Angeles belongs to that local
 * day, whereas `toISOString()` would report the next (UTC) day.
 */
export type DateKey = string;

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

const pad = (value: number) => String(value).padStart(2, "0");

/** Formats a Date as a key for the calendar day it falls on in local time. */
export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isDateKey(value: unknown): value is DateKey {
  if (typeof value !== "string") return false;
  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) return false;
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/**
 * Converts a key to a whole number of days since 1970-01-01. The arithmetic is
 * done in UTC so daylight-saving transitions (23 or 25 hour days) never shift
 * the result.
 */
export function toDayNumber(key: DateKey): number {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

/** Index of the ISO week (Monday to Sunday) containing the given day. */
export function toWeekNumber(dayNumber: number): number {
  // 1970-01-01 was a Thursday, so its week started three days earlier.
  return Math.floor((dayNumber + 3) / 7);
}

/**
 * The period a day belongs to for a habit's frequency: the day itself for
 * daily habits, its ISO week for weekly ones. Days in the same period map to
 * the same number and consecutive periods to consecutive numbers.
 */
export function toPeriodNumber(key: DateKey, frequency: Frequency): number {
  const day = toDayNumber(key);
  return frequency === "daily" ? day : toWeekNumber(day);
}
