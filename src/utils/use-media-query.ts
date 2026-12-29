import { useCallback, useSyncExternalStore } from "react";

const canMatch = (): boolean =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";

// The server can't know the viewport; hydration starts from the same value.
const getServerSnapshot = (): boolean => false;

export function useMediaQuery(matchesQuery: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!canMatch()) return () => {};
      const mq = window.matchMedia(matchesQuery);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [matchesQuery],
  );
  const getSnapshot = (): boolean =>
    canMatch() && window.matchMedia(matchesQuery).matches;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
