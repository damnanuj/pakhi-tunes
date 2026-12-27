import type { QueryKey } from "@tanstack/react-query";
import { useRecentSearchStore } from "src/features/Explore/store/recentSearchStore";
import { FAVORITES_QUERY_KEY } from "src/features/favorites/queries/favoritesQuery";
import { HISTORY_QUERY_KEY } from "src/features/history/queries/historyQuery";
import { useLocalHistoryStore } from "src/features/history/store/localHistoryStore";
import { forgetHomeRows } from "src/features/Home/store/homeRowsStore";
import { MIX_QUERY_KEY } from "src/features/Mix/queries/mixQuery";
import { dropRoom } from "src/features/NearbySession/sync/roomActions";
import { stopPlayer } from "src/features/Player/playerCleanup";
import { resetPlaybackPreferences } from "src/features/Player/store/playbackPreferences";
import { PLAYLISTS_QUERY_KEY } from "src/features/Playlist/queries/playlistQuery";
import { clearRecapQueries } from "src/features/Recap/queries/recapQuery";
import { HOME_RECS_QUERY_KEY } from "src/features/Recommendations/queries/homeRecsQuery";
import { useRecentContextsStore } from "src/features/Recents/store/recentContextsStore";
import { TASTE_QUERY_KEY } from "src/features/Taste/queries/tasteQuery";
import { useTasteStore } from "src/features/Taste/store/tasteStore";
import { queryClient } from "src/utils/query/queryClient";
import { useAuthStore } from "../store/authStore";

/** Server answers that belong to one account. The catalog (songs, artists, genres) is the same for everyone. */
const ACCOUNT_QUERY_KEYS: QueryKey[] = [
  FAVORITES_QUERY_KEY,
  HISTORY_QUERY_KEY,
  PLAYLISTS_QUERY_KEY,
  MIX_QUERY_KEY,
  HOME_RECS_QUERY_KEY,
  [...TASTE_QUERY_KEY, "me"],
  ["recommendations"],
];

/**
 * Removes everything an account leaves on this phone.
 * Kept on purpose: downloads, and the guest id with its listening time (else
 * logging in and out would reset the guest limit).
 */
function clearAccountData(userId: string) {
  void stopPlayer();
  dropRoom();

  useLocalHistoryStore.getState().clearAll();
  useRecentSearchStore.getState().clearAll();
  useRecentContextsStore.getState().release();
  resetPlaybackPreferences();

  const listener = `user:${userId}`;
  useTasteStore.getState().forget(listener);
  forgetHomeRows(listener);

  // → the saved copy of Home on the phone is rewritten without them too
  for (const queryKey of ACCOUNT_QUERY_KEYS) queryClient.removeQueries({ queryKey });
  clearRecapQueries(queryClient);
}

/**
 * Cleans up whenever an account leaves this phone: logout, a login the server
 * no longer accepts, or another account taking over. Mounted once, in AuthProvider.
 */
export function watchAccountChange() {
  return useAuthStore.subscribe((state, previous) => {
    const userId = previous.user?.id;
    if (userId && state.user?.id !== userId) clearAccountData(userId);
  });
}
