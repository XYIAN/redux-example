import { useSyncExternalStore } from "react";
import { toDateKey, type DateKey } from "./dates";

const CHECK_INTERVAL_MS = 60_000;

function subscribe(onChange: () => void) {
  const interval = window.setInterval(onChange, CHECK_INTERVAL_MS);
  window.addEventListener("focus", onChange);
  // Mobile browsers often show a tab again without firing focus, and
  // background tabs throttle the interval.
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(interval);
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

const getToday = () => toDateKey(new Date());

/**
 * Today's local date key. Re-checked every minute, on window focus and when
 * the page becomes visible, so a tab left open overnight rolls over to the
 * new day. Because the snapshot is a string, components only re-render when
 * the date actually changes.
 */
export function useToday(): DateKey {
  return useSyncExternalStore(subscribe, getToday);
}
