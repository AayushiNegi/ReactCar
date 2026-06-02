import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Returns false during SSR and the first client render, then true. Used to gate
 * localStorage-backed state (Zustand persist) so server markup matches the
 * initial client markup and we avoid hydration mismatch warnings.
 *
 * Implemented with useSyncExternalStore (rather than setState-in-effect) so the
 * server/client snapshots are declared explicitly.
 */
export function useHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true, // client snapshot
    () => false, // server snapshot
  );
}
