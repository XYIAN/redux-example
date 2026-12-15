import { toDayNumber, toWeekNumber, type DateKey } from "./dates";
import type { Frequency } from "./habitsSlice";

/**
 * Number of consecutive periods (days or ISO weeks) with at least one
 * completion, counting back from the current period.
 *
 * The current period is still "open": if it has no completion yet, the streak
 * is counted from the previous period instead of being reset to zero. A
 * streak only breaks once a whole period passes without a completion.
 */
export function calculateStreak(
  completedDates: readonly DateKey[],
  frequency: Frequency,
  today: DateKey,
): number {
  const toPeriod =
    frequency === "daily"
      ? (key: DateKey) => toDayNumber(key)
      : (key: DateKey) => toWeekNumber(toDayNumber(key));

  const currentPeriod = toPeriod(today);
  const periods = new Set(
    completedDates.map(toPeriod).filter((period) => period <= currentPeriod),
  );

  let period = periods.has(currentPeriod) ? currentPeriod : currentPeriod - 1;
  let streak = 0;
  while (periods.has(period)) {
    streak += 1;
    period -= 1;
  }
  return streak;
}

/** Human-readable streak, e.g. "3 days in a row" or "1 week in a row". */
export function formatStreak(streak: number, frequency: Frequency): string {
  if (streak === 0) return "No streak yet";
  const unit = frequency === "daily" ? "day" : "week";
  return `${streak} ${unit}${streak === 1 ? "" : "s"} in a row`;
}
