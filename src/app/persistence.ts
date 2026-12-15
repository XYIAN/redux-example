import { isDateKey } from "../features/habits/dates";
import {
  FREQUENCIES,
  type Habit,
  type HabitsState,
} from "../features/habits/habitsSlice";

export const STORAGE_KEY = "redux-example:habits";
const STORAGE_VERSION = 1;

interface PersistedHabits {
  version: typeof STORAGE_VERSION;
  habits: Habit[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

function isHabit(value: unknown): value is Habit {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    FREQUENCIES.includes(value.frequency as Habit["frequency"]) &&
    Array.isArray(value.completedDates) &&
    value.completedDates.every(isDateKey) &&
    typeof value.createdAt === "string"
  );
}

function isPersistedHabits(value: unknown): value is PersistedHabits {
  return (
    isRecord(value) &&
    value.version === STORAGE_VERSION &&
    Array.isArray(value.habits) &&
    value.habits.every(isHabit)
  );
}

/**
 * Reads previously saved habits. Anything missing, unparsable or not matching
 * the expected shape yields `undefined`, so the app falls back to its initial
 * state instead of crashing on bad data.
 */
export function loadHabitsState(storage: Storage): HabitsState | undefined {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return isPersistedHabits(parsed) ? { habits: parsed.habits } : undefined;
  } catch {
    return undefined;
  }
}

/** Saves habits. Storage failures (quota, private mode) are non-fatal. */
export function saveHabitsState(state: HabitsState, storage: Storage): void {
  const data: PersistedHabits = {
    version: STORAGE_VERSION,
    habits: state.habits,
  };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // The in-memory state is still correct; persisting is best effort.
  }
}
