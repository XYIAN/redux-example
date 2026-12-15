import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App";
import { loadHabitsState } from "./app/persistence";
import { makeStore } from "./app/store";

const storage = window.localStorage;
const habits = loadHabitsState(storage);
const store = makeStore({
  preloadedState: habits ? { habits } : undefined,
  storage,
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
