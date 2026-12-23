import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTasteListener } from "src/features/Taste/store/tasteStore";
import { getBecauseYouListened, getNewFromArtists } from "../services/homeRecs.service";

/** Every personal Home row lives under this key (persisted, pull-to-refresh, taste saves). */
export const HOME_RECS_QUERY_KEY = ["homeRecs"] as const;
export const BECAUSE_QUERY_KEY = [...HOME_RECS_QUERY_KEY, "because"] as const;
export const NEW_FROM_ARTISTS_QUERY_KEY = [...HOME_RECS_QUERY_KEY, "newFromArtists"] as const;

/** → a new real listen marks it stale sooner; the server keeps one row per seed */
const BECAUSE_STALE_MS = 30 * 60 * 1000;
/** → releases don't change by the minute */
const NEW_FROM_ARTISTS_STALE_MS = 6 * 60 * 60 * 1000;

export function useBecauseYouListened() {
  const listener = useTasteListener();
  return useQuery({
    queryKey: [...BECAUSE_QUERY_KEY, listener],
    queryFn: getBecauseYouListened,
    staleTime: BECAUSE_STALE_MS,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}

export function useNewFromArtists() {
  const listener = useTasteListener();
  return useQuery({
    queryKey: [...NEW_FROM_ARTISTS_QUERY_KEY, listener],
    queryFn: getNewFromArtists,
    staleTime: NEW_FROM_ARTISTS_STALE_MS,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}
