import TrackPlayer from "react-native-track-player";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import type { ActiveTrack } from "src/features/Player/types";
import { sessionSocketService } from "../services/sessionSocket.service";
import { isHostMode } from "../store/nearbySessionStore";
import type { RoomPlayback, RoomTrack } from "../types/session.types";

/** How often listeners hear where the host is, even if nothing changed. */
const HEARTBEAT_MS = 3_000;
/** The player reports progress every second, but only while sound comes out. */
const SILENT_AFTER_MS = 2_500;

const NO_TRACK: RoomTrack = {
  trackId: "",
  trackTitle: "",
  trackArtist: "",
  trackArtwork: "",
  trackUri: "",
  trackDuration: 0,
};

/** The song the room knows about. */
let shared: RoomTrack = NO_TRACK;
/** True from picking a song until it really plays. */
let isStarting = false;
let heardAt = 0;
let beatAt = 0;

function toRoomTrack(track: ActiveTrack): RoomTrack {
  return {
    trackId: track.id,
    trackTitle: track.title,
    trackArtist: track.artist,
    trackArtwork: track.artworkUrl,
    trackUri: track.uri,
    trackDuration: Math.max(0, track.durationSec) * 1000,
  };
}

/** What the host's player is doing at this moment. */
async function readPlayer() {
  const { isPlaying, repeatMode } = usePlayerStore.getState();
  if (isStarting) return { positionMs: 0, playing: false, loading: true, repeatMode };
  const { position } = await TrackPlayer.getProgress();
  // → during a phone call the player still says "playing"
  const playing = isPlaying && Date.now() - heardAt < SILENT_AFTER_MS;
  return { positionMs: Math.round(position * 1000), playing, repeatMode };
}

/** Song, position and play/pause together: for opening a room or coming back to it. */
export async function currentPlayback(): Promise<RoomPlayback | null> {
  const track = usePlayerStore.getState().activeTrack;
  if (!isStarting) shared = track ? toRoomTrack(track) : NO_TRACK;
  return shared.trackId ? { ...shared, ...(await readPlayer()) } : null;
}

/**
 * Tells the room which song comes next, or that there is none. Called when the
 * song starts loading, so listeners load it at the same time as the host.
 */
export async function shareTrack(track: ActiveTrack | null) {
  isStarting = track !== null;
  const next = track ? toRoomTrack(track) : NO_TRACK;
  shared = next;
  if (!isHostMode()) return;
  const player = await readPlayer();
  if (shared === next) sessionSocketService.emit("host:trackChange", { ...next, ...player });
}

/** Sends the position with a play, pause or seek, unless the song changed meanwhile. */
async function sharePosition(event: string, soughtMs?: number) {
  const { trackId } = shared;
  const isCurrent = () =>
    shared.trackId === trackId && usePlayerStore.getState().activeTrack?.id === trackId;
  if (!trackId || !isHostMode() || !isCurrent()) return;
  const { positionMs, repeatMode } = await readPlayer();
  if (!isCurrent()) return;
  sessionSocketService.emit(event, { positionMs: soughtMs ?? positionMs, repeatMode });
}

/** From the native player, so the lock screen, headphones and phone calls count too. */
export function sharePlay() {
  heardAt = Date.now();
  // → a late event of the previous song must not start the next one
  if (usePlayerStore.getState().activeTrack?.id === shared.trackId) isStarting = false;
  return isStarting ? undefined : sharePosition("host:play");
}

export function sharePause() {
  heardAt = 0;
  return sharePosition("host:pause");
}

/** The player made progress, so the sound is on. */
export function shareProgress() {
  heardAt = Date.now();
  return sendHeartbeat();
}

/** The position is passed in: right after a seek the player may still report the old one. */
export function shareSeek(positionMs: number) {
  return sharePosition("host:seek", positionMs);
}

/**
 * Confirms where the host is. Called by a timer and by the player's own
 * progress events: timers stop while the screen is off, player events don't.
 */
export async function sendHeartbeat({ now = false, place = {} } = {}) {
  if (!isHostMode() || !shared.trackId || isStarting) return;
  if (!now && Date.now() - beatAt < HEARTBEAT_MS - 100) return;
  beatAt = Date.now();

  const { trackId } = shared;
  const player = await readPlayer();
  if (shared.trackId !== trackId || isStarting) return;
  sessionSocketService.emit("host:heartbeat", { ...player, ...place, trackId });
}
