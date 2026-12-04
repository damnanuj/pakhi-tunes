import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import {
  getRecap,
  getRecapViewed,
  markRecapViewed,
} from "../services/recap.service";

const RECAP_STALE_TIME_MS = 30 * 60 * 1000;

const RECAP_KEY_ROOT = "recap";
const RECAP_VIEWED_KEY_ROOT = "recapViewed";

function recapViewedKey(year: number | null, userId: string | undefined) {
  return [RECAP_VIEWED_KEY_ROOT, year, userId] as const;
}

/** Keyed by user so switching accounts never shows the previous user's recap. */
export function useRecap(year: number | null, userId: string | undefined) {
  return useQuery({
    queryKey: [RECAP_KEY_ROOT, year, userId],
    queryFn: () => getRecap(year as number),
    enabled: Boolean(userId && year),
    staleTime: RECAP_STALE_TIME_MS,
  });
}

/** Has this user opened the recap yet? Drives the launch popup. */
export function useRecapViewed(year: number | null, userId: string | undefined) {
  return useQuery({
    queryKey: recapViewedKey(year, userId),
    queryFn: () => getRecapViewed(year as number),
    enabled: Boolean(userId && year),
    staleTime: Infinity,
  });
}

/**
 * Marks the recap as opened. Optimistic: the popup stops straight away, and
 * if the server call fails the cached flag goes back to what it was.
 */
export function useMarkRecapViewed(year: number | null, userId: string | undefined) {
  const queryClient = useQueryClient();
  const key = recapViewedKey(year, userId);

  return useMutation({
    mutationFn: async () => {
      if (year) await markRecapViewed(year);
    },
    onMutate: async () => {
      if (!year || !userId) return { previous: undefined, changed: false };
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<boolean>(key);
      queryClient.setQueryData(key, true);
      return { previous, changed: true };
    },
    onError: (_error, _variables, result) => {
      if (!result?.changed) return;
      if (result.previous === undefined) {
        // Nothing to restore; ask the server again.
        void queryClient.invalidateQueries({ queryKey: key });
      } else {
        queryClient.setQueryData(key, result.previous);
      }
    },
  });
}

/** Drops every cached recap response; call on logout. */
export function clearRecapQueries(queryClient: QueryClient) {
  queryClient.removeQueries({ queryKey: [RECAP_KEY_ROOT] });
  queryClient.removeQueries({ queryKey: [RECAP_VIEWED_KEY_ROOT] });
}
