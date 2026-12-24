import TrackPlayer, { RepeatMode, State } from "react-native-track-player";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import type { RepeatMode as RoomRepeatMode } from "src/features/Player/types";
import { suspendPositionSyncFromStatusForMs } from "src/features/Player/utils/playerPositionSync";
import { isListenerMode, useNearbySessionStore } from "../store/nearbySessionStore";
import { sessionToActiveTrack, type RoomTrack } from "../types/session.types";
import { readPosition } from "./readPosition";
import { toPhoneTime } from "./serverClock";

/*
 * Makes this phone's player do what the host's player does.
 *
 * All news from the host ends up in `host`. match() compares it with the player
 * and does the next step: load, pause, start or keep in time. Only one step runs
 * at a time and only the newest news counts, so quick changes can't overlap.
 */

/** What the host's player is doing. */
type HostState = RoomTrack & {
  playing: boolean;
  positionMs: number;
  /** Phone time at which positionMs was true. */
  at: number;
  repeatMode: RoomRepeatMode;
};

export type HostNews = Partial<RoomTrack> & {
  playing: boolean;
  positionMs: number;
  repeatMode?: RoomRepeatMode;
  /** Server time at which positionMs was true. */
  sentAt?: number | null;
};

/** Further off than this: jump. Closer: play slightly faster or slower. */
const JUMP_MS = 400;
/** A jump needs time to settle before the next one. */
const JUMP_GAP_MS = 4_000;
/** Speed changes start above the first value and stop below the second. */
const IN_TIME_MS = { start: 50, stop: 20 };
/** After loading for this long, press play without waiting for "ready". */
const LOAD_WAIT_MS = 2_500;
/** The position is only exact once the sound has been on for a moment. */
const SETTLE_MS = 400;
const SLOW_ANSWER_MS = 100;

const SILENT_STATES: State[] = [State.None, State.Paused, State.Stopped, State.Ended, State.Error];

let host: HostState | null = null;
/** The song in this phone's player; "" when the room has none, null when unknown. */
let loadedId: string | null = null;
let loadedAt = 0;
/** Play was pressed since the last load or pause. A phone call may still silence the player. */
let isStarted = false;
let playerState: State = State.None;
let playingSince = 0;
let rate = 1;
/** Null when unknown: the listener's own music may have used another one. */
let repeatMode: RoomRepeatMode | null = null;
let nextJumpAt = 0;
/** How long this phone is silent after a jump. Learned, because every phone and network differs. */
let jumpDelayMs = 150;
let isLearning = false;

/** Where the host is in the song at a given moment. */
export function hostPosition(target: HostState, now = Date.now()) {
  const position = target.playing ? target.positionMs + now - target.at : target.positionMs;
  if (!target.trackDuration) return position;
  return target.repeatMode === "one"
    ? position % target.trackDuration
    : Math.min(position, target.trackDuration);
}

/** How far this phone is behind the host; below zero when it is ahead. */
function behindBy(target: HostState, positionMs: number, at: number) {
  const behindMs = hostPosition(target, at) - positionMs;
  if (target.repeatMode !== "one" || !target.trackDuration) return behindMs;
  // → on repeat, the end of the song and its start are next to each other
  return behindMs - Math.round(behindMs / target.trackDuration) * target.trackDuration;
}

/** Takes in news from the host. Heartbeats only confirm; everything else is a change. */
export function followHost(news: HostNews, { isHeartbeat = false } = {}) {
  if (!isListenerMode()) return;
  const { activeSession } = useNearbySessionStore.getState();
  const track = news.trackUri === undefined ? (host ?? activeSession) : news;
  host = {
    trackId: track?.trackId ?? "",
    trackTitle: track?.trackTitle ?? "",
    trackArtist: track?.trackArtist ?? "",
    trackArtwork: track?.trackArtwork ?? "",
    trackUri: track?.trackUri ?? "",
    trackDuration: track?.trackDuration ?? 0,
    playing: news.playing,
    positionMs: news.positionMs,
    at: toPhoneTime(news.sentAt),
    repeatMode: news.repeatMode ?? host?.repeatMode ?? "off",
  };
  if (!isHeartbeat) {
    nextJumpAt = 0;
    // → a heartbeat never presses play again, so it can't disturb a phone call
    if (SILENT_STATES.includes(playerState)) isStarted = false;
  }
  showHost(host);
  void match();
}

/** Updates the screens, but only when something they show has changed. */
function showHost({ at: _at, positionMs, ...shown }: HostState) {
  const { activeSession } = useNearbySessionStore.getState();
  if (
    activeSession &&
    (activeSession.trackId !== shown.trackId ||
      activeSession.trackUri !== shown.trackUri ||
      activeSession.playing !== shown.playing ||
      activeSession.repeatMode !== shown.repeatMode)
  ) {
    useNearbySessionStore.setState({ activeSession: { ...activeSession, ...shown, positionMs } });
  }
  const player = usePlayerStore.getState();
  if (player.activeTrack && player.isPlaying !== shown.playing) {
    player.setPlayback({ isPlaying: shown.playing });
  }
}

/** The listener left: the player is theirs again. */
export function stopFollowing() {
  host = null;
  loadedId = null;
  isStarted = false;
  void setRate(1);
}

/** Continues after something silenced this phone. False if there is nothing to continue. */
export function resumeWithHost() {
  if (!host?.playing || !SILENT_STATES.includes(playerState)) return false;
  isStarted = false;
  void match();
  return true;
}

export function onPlayerState(state: State) {
  playerState = state;
  if (state === State.Playing) playingSince = Date.now();
  if (host) void match();
}

let isMatching = false;
let hasNews = false;

export async function match() {
  hasNews = true;
  if (isMatching) return;
  isMatching = true;
  try {
    while (hasNews && host) {
      hasNews = false;
      await matchOnce(host);
    }
  } catch {
    // → the player refused; the next news or player event tries again
  } finally {
    isMatching = false;
  }
}

async function matchOnce(target: HostState) {
  if (!target.trackUri) return clearPlayer();
  if (loadedId !== target.trackId) return load(target);
  await setRepeatMode(target.repeatMode);
  if (!target.playing) return pause(target);
  const hasMore = hostPosition(target) < target.trackDuration - 1_000 || !target.trackDuration;
  if (playerState === State.Ended && hasMore) isStarted = false;
  if (!isStarted) return hasMore ? start(target) : undefined;
  if (playerState === State.Playing) return keepInTime(target);
}

/** The host has no song: silence, and the screens wait for the next one. */
async function clearPlayer() {
  if (loadedId === "") return;
  loadedId = "";
  isStarted = false;
  usePlayerStore.getState().setActiveTrack(null);
  await TrackPlayer.reset();
}

/** Loads the song near the host's position. The player's "ready" event then leads to start(). */
async function load(target: HostState) {
  loadedId = target.trackId;
  isStarted = false;
  playerState = State.Loading;
  const track = sessionToActiveTrack(target);
  const player = usePlayerStore.getState();
  player.setActiveTrack(track);
  player.setPlayback({ isPlaying: target.playing, positionMillis: hostPosition(target) });
  player.setPlaybackLoading(true);

  await TrackPlayer.reset();
  await setRate(1);
  // → left, or the next song is already here: don't fill the player with this one
  if (host?.trackId !== target.trackId) return;
  await TrackPlayer.add({
    id: track.id,
    url: track.uri,
    title: track.title,
    artist: track.artist,
    artwork: track.artworkUrl,
    duration: track.durationSec,
  });
  repeatMode = null;
  await setRepeatMode(target.repeatMode);
  const position = hostPosition(target);
  if (position > 1_000) await TrackPlayer.seekTo(position / 1000);
  loadedAt = Date.now();
  setTimeout(() => void match(), LOAD_WAIT_MS);
}

async function pause(target: HostState) {
  if (isStarted || playerState === State.Playing) {
    isStarted = false;
    await TrackPlayer.pause();
    await setRate(1);
  }
  const { positionMs } = await readPosition();
  if (Math.abs(target.positionMs - positionMs) > IN_TIME_MS.start) await jumpTo(target.positionMs);
}

/** Presses play at the host's position, a little ahead to make up for the silence before the sound. */
async function start(target: HostState) {
  const isLoading = playerState === State.Loading || playerState === State.Buffering;
  if (isLoading && Date.now() - loadedAt < LOAD_WAIT_MS) return;
  const { positionMs, at } = await readPosition();
  const position = hostPosition(target, at) + jumpDelayMs;
  if (Math.abs(position - positionMs) > IN_TIME_MS.start) await jumpTo(position);
  if (host !== target) return;
  await TrackPlayer.play();
  isStarted = true;
  isLearning = true;
  nextJumpAt = Date.now() + JUMP_GAP_MS;
}

/** Small differences are closed by playing up to 3% faster or slower, big ones by a jump. */
async function keepInTime(target: HostState) {
  if (Date.now() - playingSince < SETTLE_MS) return;
  const { positionMs, at, tookMs } = await readPosition();
  if (tookMs > SLOW_ANSWER_MS || host !== target) return;

  const behindMs = behindBy(target, positionMs, at);
  if (isLearning && Math.abs(behindMs) < 1_500) {
    jumpDelayMs = Math.min(1_000, Math.max(0, jumpDelayMs + behindMs / 2));
  }
  isLearning = false;

  if (Math.abs(behindMs) <= JUMP_MS) {
    await setRate(rateFor(behindMs));
  } else if (Date.now() >= nextJumpAt) {
    nextJumpAt = Date.now() + JUMP_GAP_MS;
    isLearning = true;
    await setRate(1);
    await jumpTo(hostPosition(target) + jumpDelayMs);
  }
}

function rateFor(behindMs: number) {
  const off = Math.abs(behindMs);
  if (off < (rate === 1 ? IN_TIME_MS.start : IN_TIME_MS.stop)) return 1;
  const change = off > 100 ? 0.03 : 0.015;
  return behindMs > 0 ? 1 + change : 1 - change;
}

async function setRate(next: number) {
  if (rate === next) return;
  rate = next;
  await TrackPlayer.setRate(next);
}

async function setRepeatMode(next: RoomRepeatMode) {
  if (repeatMode === next) return;
  repeatMode = next;
  await TrackPlayer.setRepeatMode(next === "one" ? RepeatMode.Track : RepeatMode.Off);
}

async function jumpTo(positionMs: number) {
  // → the player may report the old position for a moment; keep it off the screen
  suspendPositionSyncFromStatusForMs(500);
  usePlayerStore.getState().setPlayback({ positionMillis: Math.max(0, Math.round(positionMs)) });
  await TrackPlayer.seekTo(Math.max(0, positionMs) / 1000);
}
