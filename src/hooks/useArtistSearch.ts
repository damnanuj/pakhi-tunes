import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSearchCategory } from "src/services";
import type { SearchArtistItem } from "src/types/songSearch.types";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { useDebouncedValue } from "./useDebouncedValue";

/** Catalog search kicks in from 2 letters; one page is plenty for a grid. */
export const MIN_ARTIST_SEARCH_LENGTH = 2;
const SEARCH_LIMIT = 30;
const SEARCH_STALE_MS = 5 * 60 * 1000;

export const normalizeArtistName = (text: string) => text.toLowerCase().trim();

/** → artists already on the page first (instant), then catalog matches, no repeats */
export function mergeArtists<T extends { id: string }>(
  local: T[],
  remote: T[],
  nameOf: (item: T) => string
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of [...local, ...remote]) {
    const name = normalizeArtistName(nameOf(item));
    if (!item.id || seen.has(item.id) || seen.has(name)) continue;
    seen.add(item.id);
    seen.add(name);
    out.push(item);
  }
  return out;
}

/** Searches the whole catalog for artists, after a short pause in typing. */
export function useArtistSearch(search: string) {
  const query = normalizeArtistName(search);
  const debouncedQuery = normalizeArtistName(useDebouncedValue(search));
  const { data, isFetching, isError, fetchStatus, refetch } = useQuery({
    queryKey: ["searchCategory", "artists", debouncedQuery, SEARCH_LIMIT],
    queryFn: () =>
      getSearchCategory<SearchArtistItem>({
        q: debouncedQuery,
        type: "artists",
        limit: SEARCH_LIMIT,
        offset: 0,
      }),
    enabled: debouncedQuery.length >= MIN_ARTIST_SEARCH_LENGTH,
    staleTime: SEARCH_STALE_MS,
    // → "ari" → "arij" keeps the old results until the new ones land, "arijit" → "shreya" doesn't
    placeholderData: (previous, previousQuery) => {
      const before = String(previousQuery?.queryKey[2] ?? "");
      const isSameSearch = debouncedQuery.startsWith(before) || before.startsWith(debouncedQuery);
      return isSameSearch ? previous : undefined;
    },
  });

  const isLongEnough = query.length >= MIN_ARTIST_SEARCH_LENGTH;
  const isSettled = query === debouncedQuery;
  const results = data?.data?.results;
  // → results of an earlier search stay out until this one's land
  const isCurrent =
    debouncedQuery.length >= MIN_ARTIST_SEARCH_LENGTH && query.startsWith(debouncedQuery);
  const artists = useMemo(
    () =>
      isCurrent
        ? (results ?? []).filter((artist) => getSongCoverUrl(artist.image ?? [], "500x500"))
        : [],
    [isCurrent, results]
  );

  return {
    /** What was typed, ready to compare with names. */
    query,
    isSearching: query.length > 0,
    isLongEnough,
    artists,
    isPending: isLongEnough && (!isSettled || isFetching),
    // → "paused" = offline, waiting for a connection
    isFailed: isLongEnough && isSettled && !isFetching && (isError || fetchStatus === "paused"),
    refetch,
  };
}
