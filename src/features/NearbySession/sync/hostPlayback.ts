import { fetchSongDetail } from "src/features/Downloads/queries/songDetailQuery";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import type { ActiveTrack } from "src/features/Player/types";
import { getPreferredStreamUrl } from "src/features/Player/utils/streamUrl";
import { sessionSocketService } from "../services/sessionSocket.service";
import { isHostMode } from "../store/nearbySessionStore";
import type { RoomPlayback, RoomTrack } from "../types/session.types";
import { readPosition } from "./readPosition";
import { toServerTime } from "./serverClock";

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

/** The song the host picked last, and whether it is still waiting to play. */
let picked: ActiveTrack | null = null;
let isStarting = false;
/** Where the picked song starts: only a host who comes back starts in the middle. */
let startMs = 0;
/** The song the room knows about. */
let shared: RoomTrack = NO_TRACK;
let heardAt = 0;
let beatAt = 0;

/** A downloaded song plays from a file on this phone; listeners need its stream. */
async function streamUrl(track: ActiveTrack): Promise<string> {
  if (/^https?:/i.test(track.uri)) return track.uri;
  const { activeArtistSong } = usePlayerStore.getState();
  const known = activeArtistSong?.id === track.id ? activeArtistSong : null;
  const song = known?.downloadUrl?.length ? known : await fetchSongDetail(track.id).catch(() => null);
  return getPreferredStreamUrl(song?.downloadUrl) ?? "";
}

async function toRoomTrack(track: ActiveTrack): Promise<RoomTrack> {
  return {
    trackId: track.id,
    trackTitle: track.title,
    trackArtist: track.artist,
    trackArtwork: track.artworkUrl,
    trackUri: await streamUrl(track),
    trackDuration: Math.max(0, track.durationSec) * 1000,
  };
}

/** What the host's player is doing at this moment. */
async function readPlayer() {
  const { isPlaying, repeatMode } = usePlayerStore.getState();
  if (isStarting) return { positionMs: startMs, playing: false, loading: true, repeatMode };
  const { positionMs, at } = await readPosition();
  // → during a phone call the player still says "playing"
  const playing = isPlaying && Date.now() - heardAt < SILENT_AFTER_MS;
  return { positionMs, at: toServerTime(at), playing, repeatMode };
}

/** Song, position and play/pause together: for opening a room or coming back to it. */
export async function currentPlayback(): Promise<RoomPlayback | null> {
  const track = isStarting ? picked : usePlayerStore.getState().activeTrack;
  if (!track) return null;
  if (shared.trackId !== track.id) shared = await toRoomTrack(track);
  return { ...shared, ...(await readPlayer()) };
}

/**
 * Tells the room which song comes next, or that there is none. Called when the
 * song starts loading, so listeners load it at the same time as the host.
 */
export async function shareTrack(track: ActiveTrack | null, positionMs = 0) {
  picked = track;
  startMs = positionMs;
  isStarting = track !== null;
  // → from here on nothing about the previous song is sent
  shared = NO_TRACK;
  if (!isHostMode()) return;

  const next = track ? await toRoomTrack(track) : NO_TRACK;
  const player = await readPlayer();
  if (picked !== track) return;
  shared = next;
  sessionSocketService.emit("host:trackChange", { ...next, ...player });
}

/** Sends the position with a play, pause or seek, unless the song changed meanwhile. */
async function sharePosition(event: string, soughtMs?: number) {
  const { trackId } = shared;
  const isCurrent = () =>
    shared.trackId === trackId && usePlayerStore.getState().activeTrack?.id === trackId;
  if (!trackId || !isHostMode() || !isCurrent()) return;
  const player = await readPlayer();
  if (!isCurrent()) return;
  sessionSocketService.emit(event, { ...player, positionMs: soughtMs ?? player.positionMs });
}

/** From the native player, so the lock screen, headphones and phone calls count too. */
export function sharePlay() {
  heardAt = Date.now();
  // → a late event of the previous song must not start the next one
  if (usePlayerStore.getState().activeTrack?.id === picked?.id) isStarting = false;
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
