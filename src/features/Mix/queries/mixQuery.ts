import { useQuery } from "@tanstack/react-query";
import { useTasteListener } from "src/features/Taste/store/tasteStore";
import { getMixes } from "../services/mix.service";

/** → same as the server, which rebuilds at most every 15 min; plays and taste saves invalidate ["mixes"] */
const MIXES_STALE_MS = 15 * 60 * 1000;

export const MIX_QUERY_KEY = ["mixes"] as const;

/** → a refetch keeps the old mixes on screen; another account starts empty, never with these */
export function useMixes() {
  const listener = useTasteListener();
  return useQuery({
    queryKey: [...MIX_QUERY_KEY, listener],
    queryFn: getMixes,
    staleTime: MIXES_STALE_MS,
    retry: 1,
  });
}

/** → one mix by its key (mix-1…3) */
export function useMix(key: string | undefined) {
  const query = useMixes();
  const mix = query.data?.mixes.find((item) => item.key === key) ?? null;
  return { ...query, mix };
}
