import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";
import { renderWithProviders } from "./test/renderWithProviders";

describe("App", () => {
  it("adds, completes and deletes a habit end to end", async () => {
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
      within(list).getByRole("button", { name: /mark drink water complete/i }),
    );
    expect(within(list).getByText("1 day in a row")).toBeInTheDocument();

    await user.click(
      within(list).getByRole("button", { name: "Delete Drink water" }),
    );
    expect(screen.getByText(/no habits yet/i)).toBeInTheDocument();
  });
});
