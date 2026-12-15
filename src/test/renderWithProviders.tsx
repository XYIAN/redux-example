import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { PropsWithChildren, ReactElement } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore, type RootState } from "../app/store";

interface ExtendedRenderOptions extends Omit<
  RenderOptions,
  "queries" | "wrapper"
> {
  preloadedState?: Partial<RootState>;
  store?: AppStore;
}

/** Renders `ui` inside a Redux Provider backed by a fresh store. */
export function renderWithProviders(
  ui: ReactElement,
  {
    preloadedState,
    store = makeStore({ preloadedState }),
    ...renderOptions
  }: ExtendedRenderOptions = {},
) {
  const Wrapper = ({ children }: PropsWithChildren) => (
    <Provider store={store}>{children}</Provider>
  );
  return {
    store,
    user: userEvent.setup(),
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}
