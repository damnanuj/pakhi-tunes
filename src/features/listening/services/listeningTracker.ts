import { AppState, type AppStateStatus } from "react-native";
import { State } from "react-native-track-player";
import { getAuthToken } from "src/features/auth/store/authStore";
import { getGuestDeviceId } from "src/features/guest/store/guestStore";
import type { ActiveTrack } from "src/features/Player/types";
import {
  canGuestListenMore,
  useGuestListeningStore,
} from "../store/guestListeningStore";
import { showGuestListeningLimitDialog } from "src/components/guestLimit/guestListeningLimitDialogStore";
import {
  isListeningTrackingEnabled,
  reportListening,
} from "./listening.service";

/**
 * Listening tracker.
 *
 * A "play" is one start of a song. Time is added only while the native player
 * is actually in the Playing state, so pauses from anywhere (in-app button,
 * lock screen, notification, headphones, phone calls) and buffering are never
 * counted. Pausing and resuming keeps the same play.
 *
 * Reports go out when the play ends (next song, song finished, player closed),
 * every PERIODIC_FLUSH_MS while playing, and when the app goes to the
 * background. Only the first report of a play carries newPlay: true, so the
 * server counts exactly one play per song start however many reports it gets.
 */

const MIN_REPORT_MS = 1000;
const PERIODIC_FLUSH_MS = 60_000;
/** Repeat-one wrap detection: last position this close to the end... */
const WRAP_END_WINDOW_MS = 5_000;
/** ...followed by a position this close to the start = the song looped. */
const WRAP_START_WINDOW_MS = 3_000;

type PlaySession = {
  track: ActiveTrack;
  playId: string;
  /** Closed playing time, excluding the open segment. */
  accumulatedMs: number;
  /** Time already reported to the server. */
  sentMs: number;
  /** Set while the player is Playing; null while paused/buffering/stopped. */
  segmentStartedAt: number | null;
  /** Whether the server has been told this play started. */
  playCounted: boolean;
  lastPositionMs: number;
};

let current: PlaySession | null = null;
let periodicTimer: ReturnType<typeof setInterval> | null = null;
let sendChain: Promise<void> = Promise.resolve();
let appStateSubscribed = false;

function isAuthenticatedUser() {
  return Boolean(getAuthToken());
}

function createPlayId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function listenedSoFar(play: PlaySession, now = Date.now()): number {
  const open =
    play.segmentStartedAt === null ? 0 : Math.max(0, now - play.segmentStartedAt);
  return play.accumulatedMs + open;
}

function openSegment(play: PlaySession, now = Date.now()) {
  if (play.segmentStartedAt === null) {
    play.segmentStartedAt = now;
  }
  syncPeriodicTimer();
}

function closeSegment(play: PlaySession, now = Date.now()) {
  if (play.segmentStartedAt !== null) {
    play.accumulatedMs += Math.max(0, now - play.segmentStartedAt);
    play.segmentStartedAt = null;
  }
  syncPeriodicTimer();
}

function syncPeriodicTimer() {
  const shouldRun = current !== null && current.segmentStartedAt !== null;
  if (shouldRun && !periodicTimer) {
    periodicTimer = setInterval(() => {
      if (current) flush(current);
    }, PERIODIC_FLUSH_MS);
  } else if (!shouldRun && periodicTimer) {
    clearInterval(periodicTimer);
    periodicTimer = null;
  }
}

function ensureAppStateListener() {
  if (appStateSubscribed) return;
  appStateSubscribed = true;
  AppState.addEventListener("change", (state: AppStateStatus) => {
    // The OS may kill a backgrounded app without warning; send what we have.
    if (state === "background" && current) {
      flush(current);
    }
  });
}

/** Queue the unsent part of a play. Never drops a report. */
function flush(play: PlaySession, now = Date.now()) {
  const total = listenedSoFar(play, now);
  const delta = Math.floor(total - play.sentMs);
  if (delta < MIN_REPORT_MS) return;

  const newPlay = !play.playCounted;
  play.playCounted = true;
  play.sentMs += delta;

  const { track, playId } = play;
  sendChain = sendChain
    .then(() => sendReport(track, delta, newPlay, playId))
    .catch(() => {
      /* sendReport already logs; keep the chain alive */
    });
}

async function sendReport(
  track: ActiveTrack,
  listenedMs: number,
  newPlay: boolean,
  playId: string
) {
  if (!isListeningTrackingEnabled()) return;

  try {
    const result = await reportListening({
      songId: track.id,
      encryptedId: track.encryptedId,
      title: track.title,
      artist: track.artist,
      artworkUrl: track.artworkUrl,
      albumName: track.albumName,
      durationSec: track.durationSec,
      listenedMs,
      newPlay,
      playId,
      deviceId: getGuestDeviceId(),
    });

    if (!isAuthenticatedUser()) {
      if (typeof result.guestTotalListenedMs === "number") {
        useGuestListeningStore
          .getState()
          .setTotalListenedMs(result.guestTotalListenedMs);
      } else {
        useGuestListeningStore.getState().addListenedMs(listenedMs);
      }

      if (result.guestRemainingMs !== null && result.guestRemainingMs <= 0) {
        showGuestListeningLimitDialog();
      }
    }
  } catch (error) {
    console.warn("Listening report failed", error);
  }
}

/** Finish the current play: close the open segment and report the rest. */
export function endPlay() {
  const play = current;
  if (!play) return;
  closeSegment(play);
  flush(play);
  current = null;
  syncPeriodicTimer();
}

/**
 * Start a new play for `track`. Ends the previous play first.
 * Call before the native player starts the track; the Playing state event
 * opens the first segment.
 */
export function beginPlay(track: ActiveTrack, { playing = false } = {}) {
  ensureAppStateListener();
  endPlay();
  current = {
    track,
    playId: createPlayId(),
    accumulatedMs: 0,
    sentMs: 0,
    segmentStartedAt: null,
    playCounted: false,
    lastPositionMs: 0,
  };
  if (playing) openSegment(current);
}

/** Feed every native PlaybackState change here. */
export function onPlaybackState(state: State) {
  const play = current;
  if (!play) return;
  if (state === State.Playing) {
    openSegment(play);
  } else {
    closeSegment(play);
  }
}

/**
 * Feed native progress here. Detects a repeat-one loop (position wraps from
 * the end back to the start) and counts it as a new play of the same song.
 */
export function onPlaybackProgress(positionSec: number, durationSec: number) {
  const play = current;
  if (!play) return;

  const positionMs = Math.max(0, positionSec * 1000);
  const durationMs = Math.max(0, durationSec * 1000);
  const wrapped =
    durationMs > WRAP_END_WINDOW_MS + WRAP_START_WINDOW_MS &&
    play.lastPositionMs >= durationMs - WRAP_END_WINDOW_MS &&
    positionMs < WRAP_START_WINDOW_MS;

  play.lastPositionMs = positionMs;

  if (wrapped) {
    const wasPlaying = play.segmentStartedAt !== null;
    beginPlay(play.track, { playing: wasPlaying });
    if (current) current.lastPositionMs = positionMs;
  }
}

export function assertCanGuestListen(): boolean {
  if (isAuthenticatedUser()) return true;
  if (canGuestListenMore()) return true;
  showGuestListeningLimitDialog();
  return false;
}

export function getCurrentTrackedTrack() {
  return current?.track ?? null;
}
