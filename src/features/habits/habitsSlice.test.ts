import { describe, expect, it } from "vitest";
import reducer, {
  addHabit,
  habitRestored,
  habitsReplaced,
  initialState,
  removeHabit,
  toggleCompletion,
  type Habit,
  type HabitsState,
} from "./habitsSlice";

const habit = (overrides: Partial<Habit> = {}): Habit => ({
  id: "h1",
  name: "Read",
  frequency: "daily",
  completedDates: [],
  createdAt: "2026-12-01T09:00:00.000Z",
  ...overrides,
});

const stateWith = (...habits: Habit[]): HabitsState => ({ habits });

describe("habits reducer", () => {
  it("returns the initial state", () => {
    expect(reducer(undefined, { type: "unknown" })).toEqual(initialState);
  });

  describe("addHabit", () => {
    it("prepares a complete habit with a generated id and timestamp", () => {
      const action = addHabit({ name: "  Stretch  ", frequency: "weekly" });

      expect(action.payload).toEqual({
        id: expect.any(String),
        name: "Stretch",
        frequency: "weekly",
        completedDates: [],
        createdAt: expect.any(String),
      });
      expect(new Date(action.payload.createdAt).toISOString()).toBe(
        action.payload.createdAt,
      );
    });

    it("generates a unique id per habit", () => {
      const a = addHabit({ name: "A", frequency: "daily" });
      const b = addHabit({ name: "B", frequency: "daily" });
      expect(a.payload.id).not.toBe(b.payload.id);
    });

    it("appends the prepared habit, keeping the reducer deterministic", () => {
      const action = addHabit({ name: "Stretch", frequency: "daily" });
      const first = reducer(stateWith(habit()), action);
      const second = reducer(stateWith(habit()), action);

      expect(first.habits).toHaveLength(2);
      expect(first.habits[1]).toEqual(action.payload);
      expect(first).toEqual(second);
    });
  });

  describe("toggleCompletion", () => {
    it("marks a date complete and keeps dates sorted", () => {
      const state = stateWith(
        habit({ completedDates: ["2026-12-10", "2026-12-14"] }),
      );
      const next = reducer(
        state,
        toggleCompletion({ id: "h1", date: "2026-12-12" }),
      );
      expect(next.habits[0].completedDates).toEqual([
        "2026-12-10",
        "2026-12-12",
        "2026-12-14",
      ]);
    });

    it("undoes a completed date", () => {
      const state = stateWith(
        habit({ completedDates: ["2026-12-13", "2026-12-14"] }),
      );
      const next = reducer(
        state,
        toggleCompletion({ id: "h1", date: "2026-12-14" }),
      );
      expect(next.habits[0].completedDates).toEqual(["2026-12-13"]);
    });

    it("marks a weekly habit done for the week containing the date", () => {
      // Tuesday 8 December 2026 is in the week before Wednesday 16 December.
      const state = stateWith(
        habit({ frequency: "weekly", completedDates: ["2026-12-08"] }),
      );
      const next = reducer(
        state,
        toggleCompletion({ id: "h1", date: "2026-12-16" }),
      );
      expect(next.habits[0].completedDates).toEqual([
        "2026-12-08",
        "2026-12-16",
      ]);
    });

    it("undoes a weekly habit done earlier in the same week", () => {
      // Monday 14 and Wednesday 16 December 2026 share an ISO week.
      const state = stateWith(
        habit({
          frequency: "weekly",
          completedDates: ["2026-12-08", "2026-12-14", "2026-12-15"],
        }),
      );
      const next = reducer(
        state,
        toggleCompletion({ id: "h1", date: "2026-12-16" }),
      );
      expect(next.habits[0].completedDates).toEqual(["2026-12-08"]);
    });

    it("only changes the targeted habit", () => {
      const other = habit({ id: "h2", name: "Run" });
      const state = stateWith(habit(), other);
      const next = reducer(
        state,
        toggleCompletion({ id: "h1", date: "2026-12-14" }),
      );
      expect(next.habits[1]).toBe(other);
    });

    it("ignores unknown ids", () => {
      const state = stateWith(habit());
      expect(
        reducer(state, toggleCompletion({ id: "missing", date: "2026-12-14" })),
      ).toBe(state);
    });
  });

  describe("removeHabit", () => {
    it("removes the habit with the given id", () => {
      const state = stateWith(habit(), habit({ id: "h2", name: "Run" }));
      const next = reducer(state, removeHabit("h1"));
      expect(next.habits.map((h) => h.id)).toEqual(["h2"]);
    });

    it("ignores unknown ids", () => {
      const state = stateWith(habit());
      expect(reducer(state, removeHabit("missing"))).toBe(state);
    });
  });

  describe("habitRestored", () => {
    it("puts a removed habit back at its previous position", () => {
      const removed = habit({ id: "h2", name: "Run" });
      const state = stateWith(habit(), habit({ id: "h3", name: "Swim" }));
      const next = reducer(state, habitRestored({ habit: removed, index: 1 }));
      expect(next.habits.map((h) => h.id)).toEqual(["h1", "h2", "h3"]);
      expect(next.habits[1]).toEqual(removed);
    });

    it("appends when the old position no longer exists", () => {
      const removed = habit({ id: "h2", name: "Run" });
      const next = reducer(
        stateWith(),
        habitRestored({ habit: removed, index: 3 }),
      );
      expect(next.habits).toEqual([removed]);
    });

    it("does not duplicate a habit that is still present", () => {
      const state = stateWith(habit());
      expect(reducer(state, habitRestored({ habit: habit(), index: 0 }))).toBe(
        state,
      );
    });
  });

  describe("habitsReplaced", () => {
    it("replaces the whole list", () => {
      const replacement = [habit({ id: "h9", name: "Write" })];
      const next = reducer(stateWith(habit()), habitsReplaced(replacement));
      expect(next.habits).toEqual(replacement);
    });
  });
});
