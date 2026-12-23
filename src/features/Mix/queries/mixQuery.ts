import { useQuery } from "@tanstack/react-query";
import { useTasteListener } from "src/features/Taste/store/tasteStore";
import { getDailyMix } from "../services/mix.service";

/** → the mix only changes once a day; taste saves invalidate ["mixes"] */
const DAILY_MIX_STALE_MS = 30 * 60 * 1000;

export const MIX_QUERY_KEY = ["mixes"] as const;

export function useDailyMix() {
  const listener = useTasteListener();
  return useQuery({
    queryKey: [...MIX_QUERY_KEY, "daily", listener],
    queryFn: getDailyMix,
    staleTime: DAILY_MIX_STALE_MS,
    retry: 1,
  });
}
