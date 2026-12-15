import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useToday } from "./useToday";

describe("useToday", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 14, 23, 59, 30));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns today's local date key", () => {
    const { result } = renderHook(() => useToday());
    expect(result.current).toBe("2026-12-14");
  });

  it("rolls over to the next day while mounted", () => {
    const { result } = renderHook(() => useToday());

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(result.current).toBe("2026-12-15");
  });

  it("re-checks the date when the window regains focus", () => {
    const { result } = renderHook(() => useToday());

    act(() => {
      vi.setSystemTime(new Date(2026, 11, 15, 8, 0));
      window.dispatchEvent(new Event("focus"));
    });

    expect(result.current).toBe("2026-12-15");
  });

  it("re-checks the date when the page becomes visible again", () => {
    const { result } = renderHook(() => useToday());

    act(() => {
      vi.setSystemTime(new Date(2026, 11, 15, 8, 0));
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(result.current).toBe("2026-12-15");
  });

  it("stops listening when unmounted", () => {
    const removeListener = vi.spyOn(window, "removeEventListener");
    const removeDocumentListener = vi.spyOn(document, "removeEventListener");
    const { unmount } = renderHook(() => useToday());

    unmount();

    expect(removeListener).toHaveBeenCalledWith("focus", expect.any(Function));
    expect(removeDocumentListener).toHaveBeenCalledWith(
      "visibilitychange",
      expect.any(Function),
    );
    expect(vi.getTimerCount()).toBe(0);
  });
});
