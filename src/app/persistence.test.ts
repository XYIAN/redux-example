import { describe, expect, it, vi } from "vitest";
import {
  addHabit,
  removeHabit,
  type Habit,
} from "../features/habits/habitsSlice";
import { STORAGE_KEY, loadHabitsState, saveHabitsState } from "./persistence";
import { makeStore } from "./store";

const habit: Habit = {
  id: "h1",
  name: "Read",
  frequency: "daily",
  completedDates: ["2026-12-14"],
  createdAt: "2026-12-01T09:00:00.000Z",
};

const storage = () => window.localStorage;

describe("loadHabitsState", () => {
  it("returns undefined when nothing is saved", () => {
    expect(loadHabitsState(storage())).toBeUndefined();
  });

  it("round-trips saved habits", () => {
    saveHabitsState({ habits: [habit] }, storage());
    expect(loadHabitsState(storage())).toEqual({ habits: [habit] });
  });

  it("returns undefined for corrupt JSON", () => {
    storage().setItem(STORAGE_KEY, "{not json");
    expect(loadHabitsState(storage())).toBeUndefined();
  });

  it.each([
    ["a non-object", "42"],
    ["null", "null"],
    ["an unknown version", JSON.stringify({ version: 99, habits: [] })],
    [
      "habits that are not an array",
      JSON.stringify({ version: 1, habits: {} }),
    ],
  ])("returns undefined for %s", (_label, raw) => {
    storage().setItem(STORAGE_KEY, raw);
    expect(loadHabitsState(storage())).toBeUndefined();
  });

  it.each([
    ["missing fields", { id: "h2" }],
    ["an invalid frequency", { ...habit, id: "h2", frequency: "hourly" }],
    [
      "an invalid completion date",
      { ...habit, id: "h2", completedDates: ["yesterday"] },
    ],
    ["a repeated id", { ...habit, name: "Duplicate" }],
  ])("drops a habit with %s but keeps the valid ones", (_label, badHabit) => {
    const other: Habit = { ...habit, id: "h3", name: "Run" };
    storage().setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, habits: [habit, badHabit, other] }),
    );
    expect(loadHabitsState(storage())).toEqual({ habits: [habit, other] });
  });

  it("returns undefined when storage cannot be read", () => {
    const failing = {
      getItem: vi.fn(() => {
        throw new Error("SecurityError");
      }),
    };
    expect(loadHabitsState(failing as unknown as Storage)).toBeUndefined();
  });
});

describe("saveHabitsState", () => {
  it("writes a versioned payload", () => {
    saveHabitsState({ habits: [habit] }, storage());
    expect(JSON.parse(storage().getItem(STORAGE_KEY)!)).toEqual({
      version: 1,
      habits: [habit],
    });
  });

  it("swallows storage errors such as an exceeded quota", () => {
    const failing = {
      setItem: vi.fn(() => {
        throw new Error("QuotaExceededError");
      }),
    };
    expect(() =>
      saveHabitsState({ habits: [habit] }, failing as unknown as Storage),
    ).not.toThrow();
    expect(failing.setItem).toHaveBeenCalledOnce();
  });
});

describe("makeStore persistence", () => {
  it("saves habits whenever they change", () => {
    const store = makeStore({ storage: storage() });

    store.dispatch(addHabit({ name: "Stretch", frequency: "weekly" }));
    expect(loadHabitsState(storage())?.habits).toEqual(
      store.getState().habits.habits,
    );

    store.dispatch(removeHabit(store.getState().habits.habits[0].id));
    expect(loadHabitsState(storage())).toEqual({ habits: [] });
  });

  it("does not write when habits are unchanged", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    const store = makeStore({ storage: storage() });

    store.dispatch({ type: "unrelated/action" });
    store.dispatch(removeHabit("missing"));

    expect(setItem).not.toHaveBeenCalled();
  });

  it("does not persist without a storage", () => {
    const store = makeStore();
    store.dispatch(addHabit({ name: "Stretch", frequency: "daily" }));
    expect(storage().getItem(STORAGE_KEY)).toBeNull();
  });

  it("starts from preloaded state", () => {
    const store = makeStore({
      preloadedState: { habits: { habits: [habit] } },
    });
    expect(store.getState().habits.habits).toEqual([habit]);
  });
});
