import { usePlayerStore } from "src/features/Player/store/playerStore";
import type { ArtistSong } from "src/types/artistSongs.types";
import { isHostMode, isPrivateRoomHost, useNearbySessionStore } from "../store/nearbySessionStore";
import { sessionQueueTrackToArtistSong, type SessionQueueTrack } from "../types/session.types";

/** Songs the host already started; the server may still list them for a moment. */
const startedItemIds = new Set<string>();
/** Room songs that are in the host's own "Up next" right now. */
let mirroredSongIds = new Set<string>();

/** Shows the room queue to everyone in the room. */
export function applyRoomQueue(queue: SessionQueueTrack[]) {
  useNearbySessionStore.setState({
    roomQueue: queue.filter((item) => !startedItemIds.has(item.queueItemId)),
  });
  mirrorRoomQueue();
}

/** Puts the room's songs before the host's own in the host's "Up next". */
export function mirrorRoomQueue() {
  if (!isHostMode()) return;
  const { queue, queueIndex, activeTrack, replaceUpcomingWithSongs } = usePlayerStore.getState();
  // → mid song change; it runs again once the new song is active
  if (!activeTrack || (queue.length > 0 && queue[queueIndex]?.id !== activeTrack.id)) return;

  const roomSongs = useNearbySessionStore.getState().roomQueue.map(sessionQueueTrackToArtistSong);
  if (roomSongs.length === 0 && mirroredSongIds.size === 0) return;
  const ownSongs = queue.slice(queueIndex + 1).filter((song) => !mirroredSongIds.has(song.id));
  mirroredSongIds = new Set(roomSongs.map((song) => song.id));
  replaceUpcomingWithSongs([...roomSongs, ...ownSongs]);
}

/** Takes the first room song for the host to play. It leaves the queue at once, so it never starts twice. */
export function takeNextRoomSong(): ArtistSong | null {
  const [next, ...rest] = useNearbySessionStore.getState().roomQueue;
  if (!next || !isPrivateRoomHost()) return null;
  startedItemIds.add(next.queueItemId);
  useNearbySessionStore.setState({ roomQueue: rest });
  return sessionQueueTrackToArtistSong(next);
}

export function forgetRoomQueue() {
  startedItemIds.clear();
  mirroredSongIds = new Set();
}
