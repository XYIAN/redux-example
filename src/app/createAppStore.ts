import { habitsReplaced } from "../features/habits/habitsSlice";
import { STORAGE_KEY, loadHabitsState } from "./persistence";
import { makeStore, type AppStore } from "./store";

/**
 * `window.localStorage`, or `undefined` where merely reading it throws, as it
 * does when the browser blocks site data or in some sandboxed iframes.
 */
export function getBrowserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Applies habits saved by other tabs, so a stale tab never overwrites newer
 * data with its own copy on its next save. Returns an unsubscribe function.
 */
export function syncWithOtherTabs(
  store: AppStore,
  storage: Storage,
): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.storageArea !== storage) return;
    // A null key means the whole storage area was cleared.
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    const saved =
      event.newValue === null ? { habits: [] } : loadHabitsState(storage);
    if (saved) store.dispatch(habitsReplaced(saved.habits));
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

/**
 * Creates the app's store: restores saved habits, saves changes and follows
 * other tabs. Without usable storage the app still works, just in memory.
 */
export function createAppStore(storage = getBrowserStorage()): AppStore {
  const habits = storage && loadHabitsState(storage);
  const store = makeStore({
    preloadedState: habits ? { habits } : undefined,
    storage,
  });
  if (storage) syncWithOtherTabs(store, storage);
  return store;
}
