import { describe, expect, it } from "vitest";
import { makeStore } from "../../app/store";
import { toggleCompletion, type Habit } from "./habitsSlice";
import { selectHabitSummaries, selectHabits } from "./selectors";

const habits: Habit[] = [
  {
    id: "h1",
    name: "Read",
    frequency: "daily",
    completedDates: ["2026-12-13", "2026-12-14"],
    createdAt: "2026-12-01T09:00:00.000Z",
  },
  {
    id: "h2",
    name: "Long run",
    frequency: "weekly",
    completedDates: ["2026-12-08"],
    createdAt: "2026-12-01T09:00:00.000Z",
  },
];

const setup = () => makeStore({ preloadedState: { habits: { habits } } });

describe("habit selectors", () => {
  it("selectHabits returns the stored habits", () => {
    expect(selectHabits(setup().getState())).toBe(habits);
  });

  it("derives completion and streak for the given day", () => {
    const summaries = selectHabitSummaries(setup().getState(), "2026-12-14");

    expect(summaries).toEqual([
      expect.objectContaining({ id: "h1", completedToday: true, streak: 2 }),
      expect.objectContaining({ id: "h2", completedToday: false, streak: 1 }),
    ]);
  });

  it("reflects the passage of time", () => {
    const summaries = selectHabitSummaries(setup().getState(), "2026-12-22");

    expect(summaries[0]).toMatchObject({ completedToday: false, streak: 0 });
    expect(summaries[1]).toMatchObject({ completedToday: false, streak: 0 });
  });

  it("is memoized on state and date", () => {
    const store = setup();
    const first = selectHabitSummaries(store.getState(), "2026-12-14");

    expect(selectHabitSummaries(store.getState(), "2026-12-14")).toBe(first);
    expect(selectHabitSummaries(store.getState(), "2026-12-15")).not.toBe(
      first,
    );

    store.dispatch(toggleCompletion({ id: "h1", date: "2026-12-15" }));
    const updated = selectHabitSummaries(store.getState(), "2026-12-15");
    expect(updated[0]).toMatchObject({ completedToday: true, streak: 3 });
  });
});
