import { useCallback, useRef } from "react";
import { useFocusEffect } from "expo-router";
import { useHomeRefreshStore } from "src/features/Home/store/homeRefreshStore";

type Refetchable = {
  isStale: boolean;
  isFetching: boolean;
  refetch: (options: { cancelRefetch: boolean }) => unknown;
};

/**
 * → Home stays mounted behind other tabs, so a row marked stale (new listen)
 * refreshes when the listener comes back to it, not while they're away.
 * One try per focus, per time it turns stale, and per refresh round (next song,
 * app opened again): a failed refetch leaves the row stale, so reacting to
 * `isFetching` too would retry forever.
 */
export function useRefetchStaleOnFocus({ isStale, isFetching, refetch }: Refetchable) {
  const round = useHomeRefreshStore((state) => state.round);
  const latest = useRef({ isFetching, refetch });
  latest.current = { isFetching, refetch };

  useFocusEffect(
    useCallback(() => {
      if (isStale && !latest.current.isFetching) void latest.current.refetch({ cancelRefetch: false });
      // eslint-disable-next-line react-hooks/exhaustive-deps -- a new round is a new try
    }, [isStale, round])
  );
}
