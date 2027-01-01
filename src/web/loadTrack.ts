import TrackPlayer from "react-native-track-player";
import type { ActiveTrack } from "src/features/Player/types";

/** Loads a song at a position without playing it. */
export async function loadTrack(track: ActiveTrack, positionMillis: number) {
  await TrackPlayer.setupPlayer();
  await TrackPlayer.add({
    id: track.id,
    url: track.uri,
    title: track.title,
    artist: track.artist,
    artwork: track.artworkUrl,
    duration: track.durationSec,
  });
  await TrackPlayer.seekTo(positionMillis / 1000);
}
