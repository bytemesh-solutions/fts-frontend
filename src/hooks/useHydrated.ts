import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * false on the server and during hydration, true afterwards.
 *
 * Unlike a `useEffect` "mounted" flag in a provider, React uses the server
 * snapshot for every hydration render, including a Suspense boundary that
 * hydrates late (the Header). So client-only state (auth from localStorage)
 * gated on this hook never changes the first client render.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
