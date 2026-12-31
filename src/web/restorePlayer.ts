import TrackPlayer, { Event, State } from "react-native-track-player";
import {
  beginPlay,
  getCurrentTrackedTrack,
} from "src/features/listening/services/listeningTracker";
import { useNearbySessionStore } from "src/features/NearbySession/store/nearbySessionStore";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { loadTrack } from "./loadTrack";

/**
 * Refreshing a web page starts the app from zero. This brings the last song
 * back, paused where it was, with its queue. Browsers don't let a page start
 * sound by itself, so the listener presses play.
 */

const SONG_KEY = "pakhi-web-player";
const POSITION_KEY = "pakhi-web-player-position";

type PlayerState = ReturnType<typeof usePlayerStore.getState>;

const SAVED_FIELDS = [
  "activeTrack",
  "activeArtistSong",
  "queue",
  "originalQueue",
  "queueIndex",
  "queueSource",
  "shuffleEnabled",
  "repeatMode",
] as const;

type SavedPlayer = Pick<PlayerState, (typeof SAVED_FIELDS)[number]>;
type SavedPosition = Pick<PlayerState, "positionMillis" | "durationMillis"> & { songId: string };

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // → storage full or blocked: an old song must not come back instead
    forget();
  }
}

function forget() {
  try {
    localStorage.removeItem(SONG_KEY);
    localStorage.removeItem(POSITION_KEY);
  } catch {
    // → storage blocked: nothing was saved either
  }
}

function save(state: PlayerState, previous: PlayerState) {
  const { activeTrack, positionMillis, durationMillis } = state;
  // → in someone else's room the song is the host's
  if (!activeTrack || useNearbySessionStore.getState().role === "listener") {
    if (previous.activeTrack) forget();
    return;
  }
  if (SAVED_FIELDS.some((field) => state[field] !== previous[field])) {
    write(SONG_KEY, Object.fromEntries(SAVED_FIELDS.map((field) => [field, state[field]])));
  }
  if (
    positionMillis !== previous.positionMillis ||
    durationMillis !== previous.durationMillis ||
    activeTrack !== previous.activeTrack
  ) {
    const position: SavedPosition = { songId: activeTrack.id, positionMillis, durationMillis };
    write(POSITION_KEY, position);
  }
}

function restore() {
  const saved = read<SavedPlayer>(SONG_KEY);
  const track = saved?.activeTrack;
  if (!saved || !track?.id || !track.uri || !Array.isArray(saved.queue)) return;

  const position = read<SavedPosition>(POSITION_KEY);
  const isSameSong = position?.songId === track.id;
  const positionMillis = isSameSong ? position.positionMillis : 0;
  const durationMillis = (isSameSong && position.durationMillis) || track.durationSec * 1000;

  usePlayerStore.setState({ ...saved, positionMillis, durationMillis, isPlaying: false });
  void loadTrack(track, positionMillis);

  // → listening time counts from the moment the listener presses play
  const onState = TrackPlayer.addEventListener(Event.PlaybackState, ({ state }) => {
    if (state !== State.Playing) return;
    onState.remove();
    const isStillRestored = usePlayerStore.getState().activeTrack?.id === track.id;
    if (isStillRestored && getCurrentTrackedTrack()?.id !== track.id) {
      beginPlay(track, { playing: true });
    }
  });
}

if (typeof window !== "undefined") {
  restore();
  usePlayerStore.subscribe(save);
}
