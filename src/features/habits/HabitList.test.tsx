import {
  screen,
  waitForElementToBeRemoved,
  within,
} from "@testing-library/react";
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

    // The name stays constant; aria-pressed carries the toggle state.
    const toggle = screen.getByRole("button", { name: "Read done today" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    await user.click(toggle);

    expect(store.getState().habits.habits[0].completedDates).toContain(
      "2026-12-16",
    );
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("3 days in a row")).toBeInTheDocument();

    await user.click(toggle);

    expect(store.getState().habits.habits[0].completedDates).not.toContain(
      "2026-12-16",
    );
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("2 days in a row")).toBeInTheDocument();
  });

  it("shows a weekly habit done earlier this week as done", async () => {
    const { store, user } = renderList();

    // Completed on Monday 14 December; today is Wednesday 16 December.
    const toggle = screen.getByRole("button", {
      name: "Long run done this week",
    });
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);

    expect(store.getState().habits.habits[1].completedDates).toEqual([
      "2026-12-01",
      "2026-12-08",
    ]);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("2 weeks in a row")).toBeInTheDocument();
  });

  it("deletes a habit", async () => {
    const { store, user } = renderList();

    await user.click(screen.getByRole("button", { name: "Delete Read" }));

    expect(store.getState().habits.habits.map((h) => h.id)).toEqual(["h2"]);
    expect(screen.queryByText("Read")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent('Deleted "Read"');
  });

  it("restores a deleted habit, with its history, at its old position", async () => {
    const { store, user } = renderList();

    await user.click(screen.getByRole("button", { name: "Delete Read" }));
    await user.click(screen.getByRole("button", { name: "Undo" }));

    expect(store.getState().habits.habits).toEqual(habits);
    expect(
      within(screen.getByRole("list", { name: "Habits" })).getAllByRole(
        "listitem",
      )[0],
    ).toHaveTextContent("Read");
    await waitForElementToBeRemoved(() => screen.queryByRole("alert"));
  });

  it("keeps the undo offer when clicking elsewhere, but not after Escape", async () => {
    const { user } = renderList();

    await user.click(screen.getByRole("button", { name: "Delete Read" }));
    await user.click(document.body);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitForElementToBeRemoved(() => screen.queryByRole("alert"));
  });

  it("returns to the empty state after the last habit is deleted", async () => {
    const { user } = renderWithProviders(<HabitList />, {
      preloadedState: { habits: { habits: [habits[0]] } },
    });

    await user.click(screen.getByRole("button", { name: "Delete Read" }));

    expect(screen.getByText(/no habits yet/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
  });
});
