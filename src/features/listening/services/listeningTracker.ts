import { AppState, type AppStateStatus } from "react-native";
import { State } from "react-native-track-player";
import { getAccountId, getAuthToken } from "src/features/auth/store/authStore";
import { getGuestDeviceId } from "src/features/guest/store/guestStore";
import type { ActiveTrack } from "src/features/Player/types";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { queryClient } from "src/utils/query/queryClient";
import { tasteFieldsFromTrack } from "src/features/Taste/utils/tasteFields";
import { useRecentContextsStore } from "src/features/Recents/store/recentContextsStore";
import type { NewRecentContext } from "src/features/Recents/types/recents.types";
import { recentContextFromPlay } from "src/features/Recents/utils/recentContext";
import { startHomeRefreshRound } from "src/features/Home/store/homeRefreshStore";
import {
  isWaitingForFirstListen,
  markNewFromArtistsStale,
  refreshEmptyRows,
} from "src/features/Home/utils/personalRows";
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
/** A play this long counts as "listened" on the server (unlocks Daily Mixes). */
const MIX_LISTEN_MS = 30 * 1000;
// → the server learns a song's language, artists and album only from a 70%+ listen
const TASTE_COMPLETE_RATIO = 0.7;
const PERIODIC_FLUSH_MS = 60_000;
/** Repeat-one wrap detection: last position this close to the end... */
const WRAP_END_WINDOW_MS = 5_000;
/** ...followed by a position this close to the start = the song looped. */
const WRAP_START_WINDOW_MS = 3_000;

/** Why a play ended → the server's taste profile learns from it. */
export type PlayEndReason = "completed" | "skipped" | "stopped";

type PlaySource = { sourceType: string; sourceId: string };

type PlaySession = {
  track: ActiveTrack;
  /** Account that started the play; null = guest. */
  accountId: string | null;
  playId: string;
  /** Queue the song was started from, captured at the start of the play. */
  source: PlaySource;
  /** "Jump back in" tile for this play (album, playlist… or the song), saved after 30s. */
  context: NewRecentContext | null;
  /** Set by markPlaySkipped() right before the next song replaces this one. */
  skipped: boolean;
  /** Closed playing time, excluding the open segment. */
  accumulatedMs: number;
  /** Time already reported to the server. */
  sentMs: number;
  /** Set while the player is Playing; null while paused/buffering/stopped. */
  segmentStartedAt: number | null;
  /** Whether the server has been told this play started. */
  playCounted: boolean;
  /** Set once the 30s mark was handled (see unlockRowsEarly). */
  unlockChecked: boolean;
  lastPositionMs: number;
};

let current: PlaySession | null = null;
let periodicTimer: ReturnType<typeof setInterval> | null = null;
let sendChain: Promise<void> = Promise.resolve();
let appStateSubscribed = false;

function isAuthenticatedUser() {
  return Boolean(getAuthToken());
}

/**
 * A play started by an account never counts for anyone else after a logout.
 * A guest's play does move into the account they sign in to.
 */
const belongsToListener = (accountId: string | null) =>
  accountId === null || accountId === getAccountId();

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

// → queue source ids the server understands (genre slug, album id, seed song...)
function currentPlaySource(): PlaySource {
  const source = usePlayerStore.getState().queueSource;
  if (!source) return { sourceType: "", sourceId: "" };
  switch (source.type) {
    case "genre":
      return { sourceType: "genre", sourceId: source.slug };
    case "album":
    case "artist":
    case "playlist":
    case "mix":
      return { sourceType: source.type, sourceId: source.id };
    case "recommendations":
      return { sourceType: source.type, sourceId: source.seedSongId };
    default:
      return { sourceType: source.type, sourceId: "" };
  }
}

// → what this play adds to "Jump back in" (queue snapshot at the start of the play)
function currentRecentContext(track: ActiveTrack): NewRecentContext | null {
  const { queueSource, queue, activeArtistSong } = usePlayerStore.getState();
  const playing = activeArtistSong?.id === track.id ? activeArtistSong : undefined;
  return recentContextFromPlay(queueSource, queue, track, playing);
}

/**
 * Queue the unsent part of a play. Never drops a report.
 * The final report (endReason set) always goes out, even with < 1s unsent,
 * because it carries the skip / complete signal.
 */
function flush(play: PlaySession, now = Date.now(), endReason?: PlayEndReason) {
  if (!belongsToListener(play.accountId)) return;
  const total = listenedSoFar(play, now);
  const delta = Math.floor(total - play.sentMs);
  const isFinal = Boolean(endReason) && total > 0;
  if (delta < MIN_REPORT_MS && !isFinal) return;

  const newPlay = !play.playCounted && delta >= MIN_REPORT_MS;
  if (newPlay) play.playCounted = true;
  play.sentMs += Math.max(0, delta);

  const report: ReportArgs = {
    track: play.track,
    accountId: play.accountId,
    listenedMs: Math.max(0, delta),
    newPlay,
    playId: play.playId,
    ...(isFinal ? { endReason, playedMs: Math.floor(total), ...play.source } : {}),
  };

  // → a 30s+ listen can unlock or refresh the Daily Mixes, once the server has it
  const refreshesMixes = isFinal && total >= MIX_LISTEN_MS;
  // → same rule as the server: only these plays move the learned languages
  const durationMs = Math.max(0, Number(play.track.durationSec) || 0) * 1000;
  const teachesTaste = isFinal && durationMs > 0 && total >= durationMs * TASTE_COMPLETE_RATIO;

  // → the same 30s rule puts it on "Jump back in" (local, right away)
  if (refreshesMixes && play.context) {
    useRecentContextsStore.getState().record(play.context);
  }

  sendChain = sendChain
    .then(() => sendReport(report))
    .then(() => {
      if (teachesTaste) {
        // → Home languages (New Songs, New Albums, Top Artists) come from the taste summary:
        // re-read it now, so Home follows listening without an app restart
        void queryClient.invalidateQueries({ queryKey: ["taste", "me"] });
        // → trending follows learned languages on the server: refetched when Home is next in focus
        for (const row of ["trendingPlaylists", "trendingSongs"]) {
          void queryClient.invalidateQueries({ queryKey: ["homeRecs", row], refetchType: "none" });
        }
      }
      if (!refreshesMixes) return;
      // → a song played from a mix never refreshes the mixes: the queue must stay that mix
      if (play.source.sourceType !== "mix") {
        // → Home may ask for them at the same moment: one request is enough
        void queryClient.invalidateQueries({ queryKey: ["mixes"] }, { cancelRefetch: false });
      }
      // → a new seed may exist now: refetched when Home is next in focus, not right away
      void queryClient.invalidateQueries({ queryKey: ["homeRecs", "because"], refetchType: "none" });
      markNewFromArtistsStale();
      refreshEmptyRows();
      startHomeRefreshRound();
    })
    .catch(() => {
      /* sendReport already logs; keep the chain alive */
    });
}

/**
 * 30s into a song: when Home still has no Daily Mixes or "Because you listened to",
 * report the play now and load them, so they don't wait for the song to end.
 * Rows with content only change between songs.
 */
function unlockRowsEarly(play: PlaySession) {
  if (play.unlockChecked || listenedSoFar(play) < MIX_LISTEN_MS + MIN_REPORT_MS) return;
  play.unlockChecked = true;
  if (!isWaitingForFirstListen()) return;
  flush(play);
  sendChain = sendChain.then(refreshEmptyRows);
}

type ReportArgs = {
  track: ActiveTrack;
  accountId: string | null;
  listenedMs: number;
  newPlay: boolean;
  playId: string;
  endReason?: PlayEndReason;
  playedMs?: number;
  sourceType?: string;
  sourceId?: string;
};

async function sendReport({ track, accountId, ...report }: ReportArgs) {
  if (!isListeningTrackingEnabled()) return;
  // → checked again: reports wait in line, and the account may have left meanwhile
  if (!belongsToListener(accountId)) return;

  try {
    const result = await reportListening({
      songId: track.id,
      encryptedId: track.encryptedId,
      title: track.title,
      artist: track.artist,
      artworkUrl: track.artworkUrl,
      albumName: track.albumName,
      durationSec: track.durationSec,
      ...tasteFieldsFromTrack(track),
      ...report,
      deviceId: getGuestDeviceId(),
    });

    if (!isAuthenticatedUser()) {
      if (typeof result.guestTotalListenedMs === "number") {
        useGuestListeningStore
          .getState()
          .setTotalListenedMs(result.guestTotalListenedMs);
      } else {
        useGuestListeningStore.getState().addListenedMs(report.listenedMs);
      }

      if (result.guestRemainingMs !== null && result.guestRemainingMs <= 0) {
        showGuestListeningLimitDialog();
      }
    }
  } catch (error) {
    console.warn("Listening report failed", error);
  }
}

/**
 * Finish the current play: close the open segment and report the rest.
 * No reason given → "skipped" if markPlaySkipped() ran, else "stopped".
 */
export function endPlay(reason?: PlayEndReason) {
  const play = current;
  if (!play) return;
  closeSegment(play);
  flush(play, Date.now(), reason ?? (play.skipped ? "skipped" : "stopped"));
  current = null;
  syncPeriodicTimer();
}

/** Resolves once every report queued so far was sent (or failed). */
export const waitForListeningReports = () => sendChain;

/** User pressed Next (in app, notification or headphones) on the current song. */
export function markPlaySkipped() {
  if (current) current.skipped = true;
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
    accountId: getAccountId(),
    playId: createPlayId(),
    source: currentPlaySource(),
    context: currentRecentContext(track),
    skipped: false,
    accumulatedMs: 0,
    sentMs: 0,
    segmentStartedAt: null,
    playCounted: false,
    unlockChecked: false,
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
  unlockRowsEarly(play);

  if (wrapped) {
    const wasPlaying = play.segmentStartedAt !== null;
    endPlay("completed");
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
