import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import AddHabitForm, { MAX_NAME_LENGTH } from "./AddHabitForm";

describe("AddHabitForm", () => {
  it("adds a daily habit by default and clears the input", async () => {
    const { store, user } = renderWithProviders(<AddHabitForm />);
    const nameInput = screen.getByRole("textbox", { name: /habit name/i });

    await user.type(nameInput, "Read 20 pages");
    await user.click(screen.getByRole("button", { name: /add habit/i }));

    expect(store.getState().habits.habits).toEqual([
      expect.objectContaining({ name: "Read 20 pages", frequency: "daily" }),
    ]);
    expect(nameInput).toHaveValue("");
  });

  it("adds a weekly habit when weekly is selected", async () => {
    const { store, user } = renderWithProviders(<AddHabitForm />);

    await user.type(screen.getByLabelText(/habit name/i), "Long run");
    await user.click(screen.getByRole("radio", { name: /weekly/i }));
    await user.keyboard("{Enter}");

    expect(store.getState().habits.habits).toEqual([
      expect.objectContaining({ name: "Long run", frequency: "weekly" }),
    ]);
  });

  it("submits with the Enter key", async () => {
    const { store, user } = renderWithProviders(<AddHabitForm />);

    await user.type(screen.getByLabelText(/habit name/i), "Meditate{Enter}");

    expect(store.getState().habits.habits).toHaveLength(1);
  });

  it.each([
    ["empty", ""],
    ["whitespace-only", "   "],
  ])("rejects an %s name with an accessible error", async (_label, value) => {
    const { store, user } = renderWithProviders(<AddHabitForm />);
    const nameInput = screen.getByLabelText(/habit name/i);

    if (value) await user.type(nameInput, value);
    await user.click(screen.getByRole("button", { name: /add habit/i }));

    expect(store.getState().habits.habits).toHaveLength(0);
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveAccessibleDescription("Enter a habit name.");
    expect(nameInput).toHaveFocus();
  });

  it("rejects a name that is already tracked, ignoring case", async () => {
    const { store, user } = renderWithProviders(<AddHabitForm />, {
      preloadedState: {
        habits: {
          habits: [
            {
              id: "h1",
              name: "Read",
              frequency: "daily",
              completedDates: [],
              createdAt: "2026-12-01T09:00:00.000Z",
            },
          ],
        },
      },
    });
    const nameInput = screen.getByLabelText(/habit name/i);

    await user.type(nameInput, "  read {Enter}");

    expect(store.getState().habits.habits).toHaveLength(1);
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveAccessibleDescription('You already track "read".');
    expect(nameInput).toHaveFocus();
  });

  it("clears the error once the user starts typing", async () => {
    const { user } = renderWithProviders(<AddHabitForm />);
    const nameInput = screen.getByLabelText(/habit name/i);

    await user.click(screen.getByRole("button", { name: /add habit/i }));
    await user.type(nameInput, "R");

    expect(nameInput).toHaveAttribute("aria-invalid", "false");
    expect(screen.queryByText("Enter a habit name.")).not.toBeInTheDocument();
  });

  it("limits the name length", () => {
    renderWithProviders(<AddHabitForm />);
    expect(screen.getByLabelText(/habit name/i)).toHaveAttribute(
      "maxlength",
      String(MAX_NAME_LENGTH),
    );
  });
});
