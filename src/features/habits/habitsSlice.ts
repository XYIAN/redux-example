import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { DateKey } from "./dates";

export const FREQUENCIES = ["daily", "weekly"] as const;
export type Frequency = (typeof FREQUENCIES)[number];

export interface Habit {
  id: string;
  name: string;
  frequency: Frequency;
  /** Local calendar days the habit was completed on, sorted ascending. */
  completedDates: DateKey[];
  /** ISO timestamp. */
  createdAt: string;
}

export interface HabitsState {
  habits: Habit[];
}

export const initialState: HabitsState = {
  habits: [],
};

export const habitsSlice = createSlice({
  name: "habits",
  initialState,
  reducers: {
    addHabit: {
      reducer(state, action: PayloadAction<Habit>) {
        state.habits.push(action.payload);
      },
      // Side effects (id generation, reading the clock) live in the prepare
      // callback so the reducer stays pure and replayable.
      prepare(input: { name: string; frequency: Frequency }) {
        return {
          payload: {
            id: nanoid(),
            name: input.name.trim(),
            frequency: input.frequency,
            completedDates: [],
            createdAt: new Date().toISOString(),
          } satisfies Habit,
        };
      },
    },
    toggleCompletion(
      state,
      action: PayloadAction<{ id: string; date: DateKey }>,
    ) {
      const habit = state.habits.find((h) => h.id === action.payload.id);
      if (!habit) return;
      const { date } = action.payload;
      if (habit.completedDates.includes(date)) {
        habit.completedDates = habit.completedDates.filter((d) => d !== date);
      } else {
        habit.completedDates.push(date);
        habit.completedDates.sort();
      }
    },
    removeHabit(state, action: PayloadAction<string>) {
      const index = state.habits.findIndex((h) => h.id === action.payload);
      if (index !== -1) state.habits.splice(index, 1);
    },
    /** Replaces all habits, e.g. after another tab saved a newer list. */
    habitsReplaced(state, action: PayloadAction<Habit[]>) {
      state.habits = action.payload;
    },
  },
});

export const { addHabit, toggleCompletion, removeHabit, habitsReplaced } =
  habitsSlice.actions;
export default habitsSlice.reducer;
