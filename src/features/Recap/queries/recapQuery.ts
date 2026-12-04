import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getRecap,
  getRecapViewed,
  markRecapViewed,
} from "../services/recap.service";

const RECAP_STALE_TIME_MS = 30 * 60 * 1000;

function recapViewedKey(year: number | null, userId: string | undefined) {
  return ["recapViewed", year, userId] as const;
}

/** Keyed by user so switching accounts never shows the previous user's recap. */
export function useRecap(year: number | null, userId: string | undefined) {
  return useQuery({
    queryKey: ["recap", year, userId],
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

/** Marks the recap as opened and stops the popup straight away. */
export function useMarkRecapViewed(year: number | null, userId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => markRecapViewed(year as number),
    onSuccess: () => {
      queryClient.setQueryData(recapViewedKey(year, userId), true);
    },
  });
}
