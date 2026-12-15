import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import { toPeriodNumber, type DateKey } from "./dates";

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
    /**
     * Toggles the habit's completion for the period containing `date`: the
     * day for daily habits, the ISO week for weekly ones. If the period is
     * already complete its completions are removed, otherwise `date` is added.
     */
    toggleCompletion(
      state,
      action: PayloadAction<{ id: string; date: DateKey }>,
    ) {
      const habit = state.habits.find((h) => h.id === action.payload.id);
      if (!habit) return;
      const { date } = action.payload;
      const period = toPeriodNumber(date, habit.frequency);
      const otherPeriods = habit.completedDates.filter(
        (d) => toPeriodNumber(d, habit.frequency) !== period,
      );
      if (otherPeriods.length < habit.completedDates.length) {
        habit.completedDates = otherPeriods;
      } else {
        habit.completedDates.push(date);
        habit.completedDates.sort();
      }
    },
    removeHabit(state, action: PayloadAction<string>) {
      const index = state.habits.findIndex((h) => h.id === action.payload);
      if (index !== -1) state.habits.splice(index, 1);
    },
    /** Puts a removed habit back at its previous position (undo delete). */
    habitRestored(
      state,
      action: PayloadAction<{ habit: Habit; index: number }>,
    ) {
      const { habit, index } = action.payload;
      if (state.habits.some((h) => h.id === habit.id)) return;
      state.habits.splice(index, 0, habit);
    },
    /** Replaces all habits, e.g. after another tab saved a newer list. */
    habitsReplaced(state, action: PayloadAction<Habit[]>) {
      state.habits = action.payload;
    },
  },
});

export const {
  addHabit,
  toggleCompletion,
  removeHabit,
  habitRestored,
  habitsReplaced,
} = habitsSlice.actions;
export default habitsSlice.reducer;
