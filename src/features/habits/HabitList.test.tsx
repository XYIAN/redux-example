import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import HabitList from "./HabitList";
import type { Habit } from "./habitsSlice";

const habits: Habit[] = [
  {
    id: "h1",
    name: "Read",
    frequency: "daily",
    completedDates: ["2026-12-14", "2026-12-15"],
    createdAt: "2026-12-01T09:00:00.000Z",
  },
  {
    id: "h2",
    name: "Long run",
    frequency: "weekly",
    completedDates: ["2026-12-01", "2026-12-08", "2026-12-14"],
    createdAt: "2026-12-01T09:00:00.000Z",
  },
];

const renderList = () =>
  renderWithProviders(<HabitList />, {
    preloadedState: { habits: { habits } },
  });

describe("HabitList", () => {
  beforeEach(() => {
    // Pin "today" to Wednesday 16 December 2026 without faking timers.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 16, 9, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows an empty state when there are no habits", () => {
    renderWithProviders(<HabitList />);
    expect(screen.getByText(/no habits yet/i)).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("lists each habit with its frequency and streak", () => {
    renderList();
    const items = within(
      screen.getByRole("list", { name: "Habits" }),
    ).getAllByRole("listitem");

    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("Read");
    expect(items[0]).toHaveTextContent("Daily");
    expect(items[0]).toHaveTextContent("2 days in a row");
    expect(items[1]).toHaveTextContent("Long run");
    expect(items[1]).toHaveTextContent("Weekly");
    expect(items[1]).toHaveTextContent("3 weeks in a row");
  });

  it("marks a habit complete for today and undoes it", async () => {
    const { store, user } = renderList();

    const markButton = screen.getByRole("button", {
      name: "Mark Read complete for today",
    });
    expect(markButton).toHaveAttribute("aria-pressed", "false");

    await user.click(markButton);

    expect(store.getState().habits.habits[0].completedDates).toContain(
      "2026-12-16",
    );
    const undoButton = screen.getByRole("button", {
      name: "Undo today's completion of Read",
    });
    expect(undoButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("3 days in a row")).toBeInTheDocument();

    await user.click(undoButton);

    expect(store.getState().habits.habits[0].completedDates).not.toContain(
      "2026-12-16",
    );
    expect(screen.getByText("2 days in a row")).toBeInTheDocument();
  });

  it("deletes a habit", async () => {
    const { store, user } = renderList();

    await user.click(screen.getByRole("button", { name: "Delete Read" }));

    expect(store.getState().habits.habits.map((h) => h.id)).toEqual(["h2"]);
    expect(screen.queryByText("Read")).not.toBeInTheDocument();
  });

  it("returns to the empty state after the last habit is deleted", async () => {
    const { user } = renderWithProviders(<HabitList />, {
      preloadedState: { habits: { habits: [habits[0]] } },
    });

    await user.click(screen.getByRole("button", { name: "Delete Read" }));

    expect(screen.getByText(/no habits yet/i)).toBeInTheDocument();
  });
});
