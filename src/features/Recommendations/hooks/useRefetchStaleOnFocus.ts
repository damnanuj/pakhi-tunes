import { useCallback } from "react";
import { useFocusEffect } from "expo-router";

type Refetchable = { isStale: boolean; isFetching: boolean; refetch: () => unknown };

/**
 * → Home stays mounted behind other tabs, so a row marked stale (new listen)
 * refreshes when the listener comes back to it, not while they're away.
 */
export function useRefetchStaleOnFocus(query: Refetchable) {
  const { isStale, isFetching, refetch } = query;
  useFocusEffect(
    useCallback(() => {
      if (isStale && !isFetching) void refetch();
    }, [isStale, isFetching, refetch])
  );
}
