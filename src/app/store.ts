import {
  combineSlices,
  configureStore,
  createListenerMiddleware,
} from "@reduxjs/toolkit";
import { habitsReplaced, habitsSlice } from "../features/habits/habitsSlice";
import { saveHabitsState } from "./persistence";

const rootReducer = combineSlices(habitsSlice);

export type RootState = ReturnType<typeof rootReducer>;

export interface MakeStoreOptions {
  preloadedState?: Partial<RootState>;
  /** When provided, habits are saved to this storage whenever they change. */
  storage?: Storage;
}

/**
 * Creates a new store instance. The app creates one at startup; tests create a
 * fresh one per case so state never leaks between them.
 */
export function makeStore({ preloadedState, storage }: MakeStoreOptions = {}) {
  const listenerMiddleware = createListenerMiddleware();

  if (storage) {
    listenerMiddleware.startListening.withTypes<RootState>()({
      // Habits replaced from another tab's save are already in storage.
      predicate: (action, currentState, previousState) =>
        currentState.habits !== previousState.habits &&
        !habitsReplaced.match(action),
      effect: (_action, api) => {
        saveHabitsState(api.getState().habits, storage);
      },
    });
  }

  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
