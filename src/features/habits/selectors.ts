import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import { toPeriodNumber, type DateKey } from "./dates";
import type { Habit } from "./habitsSlice";
import { calculateStreak } from "./streak";

export interface HabitSummary extends Habit {
  /** Done today (daily habits) or at any point this ISO week (weekly). */
  completedThisPeriod: boolean;
  streak: number;
}

export const selectHabits = (state: RootState) => state.habits.habits;

/**
 * Habits enriched with derived, display-ready data. Memoized on the habits
 * array and the date, so components re-render only when either changes.
 */
export const selectHabitSummaries = createSelector(
  [selectHabits, (_state: RootState, today: DateKey) => today],
  (habits, today): HabitSummary[] =>
    habits.map((habit) => {
      const currentPeriod = toPeriodNumber(today, habit.frequency);
      return {
        ...habit,
        completedThisPeriod: habit.completedDates.some(
          (date) => toPeriodNumber(date, habit.frequency) === currentPeriod,
        ),
        streak: calculateStreak(habit.completedDates, habit.frequency, today),
      };
    }),
);
