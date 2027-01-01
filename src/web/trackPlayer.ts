import { useEffect, useRef } from "react";

/**
 * react-native-track-player for the browser: same names and events, one
 * <audio> element underneath. metro.web.config.js swaps it in, so the shared
 * player code runs unchanged.
 *
 * Only one song is loaded at a time; the queue lives in playerStore. The same
 * element is always reused, because iPhones only let an element that was
 * started by a tap play the next song on its own.
 */

export enum State {
  None = "none",
  Ready = "ready",
  Playing = "playing",
  Paused = "paused",
  Stopped = "stopped",
  Loading = "loading",
  Buffering = "buffering",
  Error = "error",
  Ended = "ended",
}

export enum Event {
  PlaybackState = "playback-state",
  PlaybackProgressUpdated = "playback-progress-updated",
  PlaybackQueueEnded = "playback-queue-ended",
  PlaybackError = "playback-error",
  RemotePlay = "remote-play",
  RemotePause = "remote-pause",
  RemoteStop = "remote-stop",
  RemoteNext = "remote-next",
  RemotePrevious = "remote-previous",
  RemoteSeek = "remote-seek",
  RemoteDuck = "remote-duck",
}

export enum RepeatMode {
  Off = 0,
  Track = 1,
  Queue = 2,
}

export enum Capability {
  Play,
  Pause,
  Stop,
  SkipToNext,
  SkipToPrevious,
  SeekTo,
}

export enum AppKilledPlaybackBehavior {
  StopPlaybackAndRemoveNotification = "stop-playback-and-remove-notification",
}

type Track = {
  id?: string;
  url: string;
  title?: string;
  artist?: string;
  artwork?: string;
  duration?: number;
};

type Payload = Record<string, unknown>;
type Listener = (payload: any) => void;

const PROGRESS_INTERVAL_MS = 1000;

const listeners = new Map<Event, Set<Listener>>();
let audio: HTMLAudioElement | null = null;
let track: Track | null = null;
let state: State = State.None;
/** True from play until pause, also while a song is still loading or failed. */
let playWanted = false;
let progressTimer: ReturnType<typeof setInterval> | null = null;

function emit(event: Event, payload: Payload = {}) {
  listeners.get(event)?.forEach((listener) => listener({ ...payload, type: event }));
}

function setState(next: State) {
  if (state === next) return;
  state = next;
  emit(Event.PlaybackState, { state: next });
  updateProgressTimer();
  if ("mediaSession" in navigator) {
    navigator.mediaSession.playbackState =
      next === State.Playing ? "playing" : track ? "paused" : "none";
  }
}

function readProgress() {
  const duration = audio && Number.isFinite(audio.duration) ? audio.duration : 0;
  return {
    position: audio?.currentTime ?? 0,
    duration: duration || track?.duration || 0,
    buffered: audio?.buffered.length ? audio.buffered.end(audio.buffered.length - 1) : 0,
  };
}

function reportProgress() {
  const progress = readProgress();
  emit(Event.PlaybackProgressUpdated, { ...progress, track: 0 });
  updateLockScreenPosition(progress);
}

function updateProgressTimer() {
  if (state === State.Playing) {
    progressTimer ??= setInterval(reportProgress, PROGRESS_INTERVAL_MS);
  } else if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
}

function updateLockScreenPosition({ position, duration }: { position: number; duration: number }) {
  if (!("mediaSession" in navigator) || !duration) return;
  try {
    navigator.mediaSession.setPositionState({
      duration,
      position: Math.min(position, duration),
      playbackRate: audio?.playbackRate || 1,
    });
  } catch {
    // → older browsers don't have it
  }
}

/** Song details and buttons on the lock screen and in the browser's media menu. */
function showOnLockScreen(next: Track | null) {
  if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = next
    ? new MediaMetadata({
        title: next.title ?? "",
        artist: next.artist ?? "",
        artwork: next.artwork ? [{ src: next.artwork, sizes: "500x500" }] : [],
      })
    : null;
}

function connectLockScreenButtons() {
  if (!("mediaSession" in navigator)) return;
  const buttons: [MediaSessionAction, (details: MediaSessionActionDetails) => void][] = [
    ["play", () => emit(Event.RemotePlay)],
    ["pause", () => emit(Event.RemotePause)],
    ["stop", () => emit(Event.RemoteStop)],
    ["nexttrack", () => emit(Event.RemoteNext)],
    ["previoustrack", () => emit(Event.RemotePrevious)],
    ["seekto", (details) => emit(Event.RemoteSeek, { position: details.seekTime ?? 0 })],
  ];
  for (const [action, handler] of buttons) {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
    } catch {
      // → this browser has no such button
    }
  }
}

function createAudio() {
  const element = new Audio();
  element.preload = "auto";
  // → events of a song that was just removed must not count
  const whenLoaded = (handler: () => void) => () => {
    if (track) handler();
  };
  element.addEventListener("canplay", whenLoaded(() => {
    if (element.paused && !element.ended) setState(State.Ready);
  }));
  element.addEventListener("playing", whenLoaded(() => setState(State.Playing)));
  element.addEventListener("waiting", whenLoaded(() => setState(State.Buffering)));
  element.addEventListener("pause", whenLoaded(() => {
    if (!element.ended) setState(State.Paused);
  }));
  element.addEventListener("ended", whenLoaded(() => {
    reportProgress();
    setState(State.Ended);
    emit(Event.PlaybackQueueEnded, { track: 0, position: element.currentTime });
  }));
  element.addEventListener("error", whenLoaded(() => {
    setState(State.Error);
    emit(Event.PlaybackError, {
      code: String(element.error?.code ?? ""),
      message: element.error?.message ?? "",
    });
  }));
  return element;
}

function getAudio() {
  if (!audio) {
    audio = createAudio();
    connectLockScreenButtons();
  }
  return audio;
}

export function addEventListener(event: Event, listener: Listener) {
  const group = listeners.get(event) ?? new Set<Listener>();
  listeners.set(event, group);
  group.add(listener);
  return { remove: () => void group.delete(listener) };
}

export function registerPlaybackService(factory: () => () => Promise<void>) {
  void factory()();
}

export async function setupPlayer() {
  if (typeof window !== "undefined") getAudio();
}

export async function updateOptions() {}

export async function add(next: Track | Track[]) {
  const [first] = Array.isArray(next) ? next : [next];
  if (!first) return;
  const element = getAudio();
  track = first;
  setState(State.Loading);
  showOnLockScreen(first);
  element.src = first.url;
  element.load();
}

export async function reset() {
  track = null;
  playWanted = false;
  if (audio) {
    audio.pause();
    audio.loop = false;
    audio.removeAttribute("src");
    audio.load();
  }
  showOnLockScreen(null);
  setState(State.None);
}

export async function play() {
  if (!track) return;
  playWanted = true;
  const element = getAudio();
  // → a song that failed is loaded again, from where it was
  if (element.error) {
    const position = element.currentTime;
    element.src = track.url;
    element.currentTime = position;
  }
  try {
    await element.play();
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    // → another song or a pause came first, or the song can't be loaded (see PlaybackError)
    if (name === "AbortError" || name === "NotSupportedError") return;
    // → the browser wants a tap first: stay paused, the play button still works
    if (name === "NotAllowedError") {
      playWanted = false;
      return setState(State.Paused);
    }
    throw error;
  }
}

export async function pause() {
  playWanted = false;
  audio?.pause();
}

export async function stop() {
  playWanted = false;
  audio?.pause();
  setState(State.Stopped);
}

/** Web only: whether the listener wants sound now. */
export const isPlayWanted = () => playWanted;

/** Web only: link of the loaded song. */
export const loadedUrl = () => track?.url ?? null;

export async function seekTo(position: number) {
  if (!audio || !track) return;
  audio.currentTime = Math.max(0, position);
  updateLockScreenPosition(readProgress());
}

export async function setRate(rate: number) {
  const element = getAudio();
  element.defaultPlaybackRate = rate;
  element.playbackRate = rate;
}

export async function setRepeatMode(mode: RepeatMode) {
  getAudio().loop = mode === RepeatMode.Track;
  return mode;
}

export async function getProgress() {
  return readProgress();
}

export async function getPlaybackState() {
  return { state };
}

export function useTrackPlayerEvents(events: Event[], handler: Listener) {
  const latest = useRef(handler);
  latest.current = handler;

  useEffect(() => {
    const subscriptions = events.map((event) =>
      addEventListener(event, (payload) => latest.current(payload))
    );
    return () => subscriptions.forEach((subscription) => subscription.remove());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, events);
}

export default {
  addEventListener,
  registerPlaybackService,
  setupPlayer,
  updateOptions,
  add,
  reset,
  play,
  pause,
  stop,
  seekTo,
  setRate,
  setRepeatMode,
  getProgress,
  getPlaybackState,
};
