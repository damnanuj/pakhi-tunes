import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTasteListener } from "src/features/Taste/store/tasteStore";
import { getMixes } from "../services/mix.service";

/** → the server rebuilds at most every 15 min; plays and taste saves invalidate ["mixes"] */
const MIXES_STALE_MS = 5 * 60 * 1000;

export const MIX_QUERY_KEY = ["mixes"] as const;

export function useMixes() {
  const listener = useTasteListener();
  return useQuery({
    queryKey: [...MIX_QUERY_KEY, listener],
    queryFn: getMixes,
    staleTime: MIXES_STALE_MS,
    // → old mixes stay on screen while a rebuild runs
    placeholderData: keepPreviousData,
    retry: 1,
  });
}

/** → one mix by its key (mix-1…3) */
export function useMix(key: string | undefined) {
  const query = useMixes();
  const mix = query.data?.mixes.find((item) => item.key === key) ?? null;
  return { ...query, mix };
}
