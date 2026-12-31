import TrackPlayer, { Event } from "react-native-track-player";
import { appToast } from "src/components/toast/appToastHelpers";
import { isListenerMode } from "src/features/NearbySession/store/nearbySessionStore";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { resolveArtistSongToTrack } from "src/features/Player/utils/resolveArtistSongToTrack";
import { loadTrack } from "./loadTrack";
import { isPlayWanted, loadedUrl } from "./trackPlayer";

/**
 * A song that can't be loaded: its link may have stopped working, so a new one
 * is asked for once. If that fails too, the song stays on screen, paused, with
 * a message; pressing play tries again.
 */

/** Link that already replaced a broken one. */
let newLink: string | null = null;
let fixingUrl: string | null = null;

function giveUp() {
  // → after the player's own "it is playing" for the same tap
  setTimeout(() => usePlayerStore.getState().setPlayback({ isPlaying: false }));
  if (!isPlayWanted()) return;
  appToast.error(
    navigator.onLine
      ? "Couldn't play this song. Please try again."
      : "You're offline. Check your internet and try again."
  );
}

async function fixSong() {
  const url = loadedUrl();
  const { activeTrack, activeArtistSong } = usePlayerStore.getState();
  if (!url || !activeTrack || isListenerMode() || fixingUrl === url) return;
  if (!activeArtistSong || url === newLink) return giveUp();

  fixingUrl = url;
  const fresh = await resolveArtistSongToTrack({ ...activeArtistSong, downloadUrl: [] });
  fixingUrl = null;
  // → another song was chosen meanwhile
  if (loadedUrl() !== url) return;
  if (!fresh) return giveUp();

  newLink = fresh.track.uri;
  const playWanted = isPlayWanted();
  await loadTrack(fresh.track, usePlayerStore.getState().positionMillis);
  if (playWanted) await TrackPlayer.play();
}

if (typeof window !== "undefined") {
  TrackPlayer.addEventListener(Event.PlaybackError, () => void fixSong());
}
