import { useSyncExternalStore } from "react";
import { toDateKey, type DateKey } from "./dates";

const CHECK_INTERVAL_MS = 60_000;

function subscribe(onChange: () => void) {
  const interval = window.setInterval(onChange, CHECK_INTERVAL_MS);
  window.addEventListener("focus", onChange);
  return () => {
    window.clearInterval(interval);
    window.removeEventListener("focus", onChange);
  };
}

const getToday = () => toDateKey(new Date());

/**
 * Today's local date key. Re-checked every minute and on window focus, so a
 * tab left open overnight rolls over to the new day. Because the snapshot is a
 * string, components only re-render when the date actually changes.
 */
export function useToday(): DateKey {
  return useSyncExternalStore(subscribe, getToday);
}
