import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";
import type { DateKey } from "./dates";
import type { Habit } from "./habitsSlice";
import { calculateStreak } from "./streak";

export interface HabitSummary extends Habit {
  completedToday: boolean;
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
    habits.map((habit) => ({
      ...habit,
      completedToday: habit.completedDates.includes(today),
      streak: calculateStreak(habit.completedDates, habit.frequency, today),
    })),
);
