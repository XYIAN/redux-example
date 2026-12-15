import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";
import { renderWithProviders } from "./test/renderWithProviders";

describe("App", () => {
  it("adds, completes, deletes and restores a habit end to end", async () => {
    const { user } = renderWithProviders(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Habit Tracker" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/no habits yet/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/habit name/i), "Drink water{Enter}");

    const list = screen.getByRole("list", { name: "Habits" });
    expect(within(list).getByText("Drink water")).toBeInTheDocument();
    expect(within(list).getByText("No streak yet")).toBeInTheDocument();

    await user.click(
      within(list).getByRole("button", { name: "Drink water done today" }),
    );
    expect(within(list).getByText("1 day in a row")).toBeInTheDocument();

    await user.click(
      within(list).getByRole("button", { name: "Delete Drink water" }),
    );
    expect(screen.getByText(/no habits yet/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Undo" }));
    const restored = screen.getByRole("list", { name: "Habits" });
    expect(within(restored).getByText("Drink water")).toBeInTheDocument();
    expect(within(restored).getByText("1 day in a row")).toBeInTheDocument();
  });
});
