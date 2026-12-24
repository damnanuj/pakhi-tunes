import { useQuery, type Query } from "@tanstack/react-query";
import { useHomeLanguages, useTasteListener } from "src/features/Taste/store/tasteStore";
import { languagesKey } from "src/features/Home/queries/newReleasesQuery";
import {
  getBecauseYouListened,
  getNewFromArtists,
  getTrendingPlaylists,
  getTrendingSongs,
  TRENDING_PLAYLISTS_ALL_LIMIT,
  TRENDING_SONGS_ALL_LIMIT,
  TRENDING_SONGS_ROW_LIMIT,
} from "../services/homeRecs.service";

/** Every personal Home row lives under this key (persisted, pull-to-refresh, taste saves). */
export const HOME_RECS_QUERY_KEY = ["homeRecs"] as const;
export const BECAUSE_QUERY_KEY = [...HOME_RECS_QUERY_KEY, "because"] as const;
export const NEW_FROM_ARTISTS_QUERY_KEY = [...HOME_RECS_QUERY_KEY, "newFromArtists"] as const;
export const TRENDING_PLAYLISTS_QUERY_KEY = [...HOME_RECS_QUERY_KEY, "trendingPlaylists"] as const;
export const TRENDING_SONGS_QUERY_KEY = [...HOME_RECS_QUERY_KEY, "trendingSongs"] as const;

/** → a new real listen marks it stale sooner; the server keeps one row per seed */
const BECAUSE_STALE_MS = 30 * 60 * 1000;
/** → releases don't change by the minute */
const NEW_FROM_ARTISTS_STALE_MS = 6 * 60 * 60 * 1000;
/** → upstream trending lists refresh every few hours */
const TRENDING_PLAYLISTS_STALE_MS = 3 * 60 * 60 * 1000;
const TRENDING_SONGS_STALE_MS = 3 * 60 * 60 * 1000;

/** → old rows stay while the languages change, but never carry over to another account */
const keepForListener =
  (listener: string) =>
  <T>(previous: T | undefined, previousQuery: Pick<Query, "queryKey"> | undefined) =>
    previousQuery?.queryKey.includes(listener) ? previous : undefined;

export function useBecauseYouListened() {
  const listener = useTasteListener();
  return useQuery({
    queryKey: [...BECAUSE_QUERY_KEY, listener],
    queryFn: getBecauseYouListened,
    staleTime: BECAUSE_STALE_MS,
    retry: 1,
  });
}

export function useNewFromArtists() {
  const listener = useTasteListener();
  return useQuery({
    queryKey: [...NEW_FROM_ARTISTS_QUERY_KEY, listener],
    queryFn: getNewFromArtists,
    staleTime: NEW_FROM_ARTISTS_STALE_MS,
    retry: 1,
  });
}

// → Home languages in the key: once listening moves them, the row refetches with the rest of Home
export function useTrendingPlaylists() {
  const listener = useTasteListener();
  const languages = useHomeLanguages();
  return useQuery({
    queryKey: [...TRENDING_PLAYLISTS_QUERY_KEY, listener, languagesKey(languages)],
    queryFn: () => getTrendingPlaylists(),
    staleTime: TRENDING_PLAYLISTS_STALE_MS,
    placeholderData: keepForListener(listener),
    retry: 1,
  });
}

/** → See all: the same blend, every playlist (the row is its first 12) */
export function useAllTrendingPlaylists() {
  const listener = useTasteListener();
  const languages = useHomeLanguages();
  return useQuery({
    queryKey: [...TRENDING_PLAYLISTS_QUERY_KEY, "all", listener, languagesKey(languages)],
    queryFn: () => getTrendingPlaylists(TRENDING_PLAYLISTS_ALL_LIMIT),
    staleTime: TRENDING_PLAYLISTS_STALE_MS,
    placeholderData: keepForListener(listener),
    retry: 1,
  });
}

/** → See all, a language outside the listener's blend: loads when its tab opens */
export function useTrendingPlaylistsByLanguage(language: string | null) {
  const listener = useTasteListener();
  return useQuery({
    queryKey: [...TRENDING_PLAYLISTS_QUERY_KEY, "language", language, listener],
    queryFn: () => getTrendingPlaylists(TRENDING_PLAYLISTS_ALL_LIMIT, language ?? undefined),
    enabled: Boolean(language),
    staleTime: TRENDING_PLAYLISTS_STALE_MS,
    retry: 1,
  });
}

// → Home languages in the key, like the playlists row
export function useTrendingSongs() {
  const listener = useTasteListener();
  const languages = useHomeLanguages();
  return useQuery({
    queryKey: [...TRENDING_SONGS_QUERY_KEY, listener, languagesKey(languages)],
    queryFn: () => getTrendingSongs(TRENDING_SONGS_ROW_LIMIT),
    staleTime: TRENDING_SONGS_STALE_MS,
    placeholderData: keepForListener(listener),
    retry: 1,
  });
}

/** → See all, the "All" tab: the same blend, 50 songs (the row is its start) */
export function useAllTrendingSongs() {
  const listener = useTasteListener();
  const languages = useHomeLanguages();
  return useQuery({
    queryKey: [...TRENDING_SONGS_QUERY_KEY, "all", listener, languagesKey(languages)],
    queryFn: () => getTrendingSongs(TRENDING_SONGS_ALL_LIMIT),
    staleTime: TRENDING_SONGS_STALE_MS,
    placeholderData: keepForListener(listener),
    retry: 1,
  });
}

/** → See all, a language tab: that chart is the same for everyone */
export function useTrendingSongsByLanguage(language: string | null) {
  return useQuery({
    queryKey: [...TRENDING_SONGS_QUERY_KEY, "language", language],
    queryFn: () => getTrendingSongs(TRENDING_SONGS_ALL_LIMIT, language ?? undefined),
    enabled: Boolean(language),
    staleTime: TRENDING_SONGS_STALE_MS,
    retry: 1,
  });
}
