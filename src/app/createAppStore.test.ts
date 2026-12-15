import { afterEach, describe, expect, it, vi } from "vitest";
import { addHabit, type Habit } from "../features/habits/habitsSlice";
import {
  createAppStore,
  getBrowserStorage,
  syncWithOtherTabs,
} from "./createAppStore";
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

/** Simulates another tab writing to storage (the browser fires this event). */
function fireStorageEvent(init: StorageEventInit) {
  window.dispatchEvent(
    new StorageEvent("storage", { storageArea: storage(), ...init }),
  );
}

const unsubscribers: (() => void)[] = [];
afterEach(() => {
  unsubscribers.splice(0).forEach((unsubscribe) => unsubscribe());
  // Restore a blocked localStorage before the shared cleanup clears it.
  vi.restoreAllMocks();
});

describe("getBrowserStorage", () => {
  it("returns localStorage when it is available", () => {
    expect(getBrowserStorage()).toBe(window.localStorage);
  });

  it("returns undefined when reading localStorage throws", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Access is denied", "SecurityError");
    });
    expect(getBrowserStorage()).toBeUndefined();
  });
});

describe("createAppStore", () => {
  it("restores saved habits and saves new changes", () => {
    saveHabitsState({ habits: [habit] }, storage());

    const store = createAppStore(storage());
    expect(store.getState().habits.habits).toEqual([habit]);

    store.dispatch(addHabit({ name: "Run", frequency: "weekly" }));
    expect(loadHabitsState(storage())?.habits).toHaveLength(2);
  });

  it("uses localStorage by default", () => {
    saveHabitsState({ habits: [habit] }, storage());
    expect(createAppStore().getState().habits.habits).toEqual([habit]);
  });

  it("still works in memory when storage is unavailable", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Access is denied", "SecurityError");
    });

    const store = createAppStore();
    store.dispatch(addHabit({ name: "Run", frequency: "daily" }));

    expect(store.getState().habits.habits).toHaveLength(1);
  });
});

describe("syncWithOtherTabs", () => {
  const setup = (preloaded: Habit[] = []) => {
    const store = makeStore({
      preloadedState: { habits: { habits: preloaded } },
      storage: storage(),
    });
    unsubscribers.push(syncWithOtherTabs(store, storage()));
    return store;
  };

  it("applies habits saved by another tab without saving them again", () => {
    const store = setup();
    saveHabitsState({ habits: [habit] }, storage());
    const setItem = vi.spyOn(Storage.prototype, "setItem");

    fireStorageEvent({
      key: STORAGE_KEY,
      newValue: storage().getItem(STORAGE_KEY),
    });

    expect(store.getState().habits.habits).toEqual([habit]);
    expect(setItem).not.toHaveBeenCalled();
  });

  it("empties the list when another tab clears storage", () => {
    const store = setup([habit]);
    storage().clear();

    fireStorageEvent({ key: null, newValue: null });

    expect(store.getState().habits.habits).toEqual([]);
  });

  it("ignores unreadable data from another tab", () => {
    const store = setup([habit]);
    storage().setItem(STORAGE_KEY, "{not json");

    fireStorageEvent({ key: STORAGE_KEY, newValue: "{not json" });

    expect(store.getState().habits.habits).toEqual([habit]);
  });

  it("ignores other keys and other storage areas", () => {
    const store = setup([habit]);

    fireStorageEvent({ key: "something-else", newValue: "1" });
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: STORAGE_KEY,
        newValue: null,
        storageArea: window.sessionStorage,
      }),
    );

    expect(store.getState().habits.habits).toEqual([habit]);
  });

  it("stops listening once unsubscribed", () => {
    const store = makeStore({ storage: storage() });
    syncWithOtherTabs(store, storage())();
    saveHabitsState({ habits: [habit] }, storage());

    fireStorageEvent({
      key: STORAGE_KEY,
      newValue: storage().getItem(STORAGE_KEY),
    });

    expect(store.getState().habits.habits).toEqual([]);
  });
});
