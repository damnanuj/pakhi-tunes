import type { QueryKey } from "@tanstack/react-query";
import type { MixList } from "src/features/Mix/types/mix.types";
import type { BecauseYouListened, NewFromArtists } from "src/features/Recommendations/types/homeRecs.types";
import { queryClient } from "src/utils/query/queryClient";

const MIXES: QueryKey = ["mixes"];
const BECAUSE: QueryKey = ["homeRecs", "because"];
const NEW_FROM_ARTISTS: QueryKey = ["homeRecs", "newFromArtists"];

/** → releases change slowly, and each refresh is a lot of work for the server */
const NEW_FROM_ARTISTS_MIN_AGE_MS = 30 * 60 * 1000;

const hasContent = (data: unknown) => {
  const { mixes, results } = (data ?? {}) as Partial<MixList & BecauseYouListened & NewFromArtists>;
  return Boolean(mixes?.length || results?.length);
};

/** → on Home right now, but with nothing to show */
const isEmptyRow = (queryKey: QueryKey) =>
  queryClient
    .getQueryCache()
    .findAll({ queryKey, type: "active" })
    .some((query) => !hasContent(query.state.data));

/** → true for a listener whose first real listen can bring up a new row */
export const isWaitingForFirstListen = () => isEmptyRow(MIXES) || isEmptyRow(BECAUSE);

/** Fetches the personal rows that have nothing to show yet. Rows with content are left alone. */
export function refreshEmptyRows() {
  for (const queryKey of [MIXES, BECAUSE, NEW_FROM_ARTISTS]) {
    // → a request that is already on its way is kept, not sent twice
    if (isEmptyRow(queryKey)) void queryClient.invalidateQueries({ queryKey }, { cancelRefetch: false });
  }
}

/** → new listening can add artists: refetched when Home is next looked at, at most every 30 min */
export function markNewFromArtistsStale() {
  void queryClient.invalidateQueries({
    queryKey: NEW_FROM_ARTISTS,
    refetchType: "none",
    predicate: (query) => Date.now() - query.state.dataUpdatedAt > NEW_FROM_ARTISTS_MIN_AGE_MS,
  });
}
