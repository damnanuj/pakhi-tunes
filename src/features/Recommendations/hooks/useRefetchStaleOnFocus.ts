import { useCallback, useRef } from "react";
import { useFocusEffect } from "expo-router";

type Refetchable = { isStale: boolean; isFetching: boolean; refetch: () => unknown };

/**
 * → Home stays mounted behind other tabs, so a row marked stale (new listen)
 * refreshes when the listener comes back to it, not while they're away.
 * One try per focus (or per time it turns stale): a failed refetch leaves the
 * row stale, so reacting to `isFetching` too would retry forever.
 */
export function useRefetchStaleOnFocus({ isStale, isFetching, refetch }: Refetchable) {
  const latest = useRef({ isFetching, refetch });
  latest.current = { isFetching, refetch };

  useFocusEffect(
    useCallback(() => {
      if (isStale && !latest.current.isFetching) void latest.current.refetch();
    }, [isStale])
  );
}
