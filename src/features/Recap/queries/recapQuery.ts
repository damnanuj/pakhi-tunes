import { useQuery } from "@tanstack/react-query";
import { getRecap } from "../services/recap.service";

const RECAP_STALE_TIME_MS = 30 * 60 * 1000;

/** Keyed by user so switching accounts never shows the previous user's recap. */
export function useRecap(year: number, userId: string | undefined) {
  return useQuery({
    queryKey: ["recap", year, userId],
    queryFn: () => getRecap(year),
    enabled: Boolean(userId),
    staleTime: RECAP_STALE_TIME_MS,
  });
}
