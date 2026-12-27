import { appToast } from "src/components/toast/appToastHelpers";
import { stopPlayer } from "src/features/Player/playerCleanup";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { resetPositionSyncSuspension } from "src/features/Player/utils/playerPositionSync";
import {
  OFFLINE,
  sessionSocketService,
  type RoomAnswer,
} from "../services/sessionSocket.service";
import { selectRoomCode, useNearbySessionStore } from "../store/nearbySessionStore";
import { usePastRoomStore } from "../store/pastRoomStore";
import { closingTime, type ActiveSession, type SessionListener } from "../types/session.types";
import { currentPlayback, shareTrack } from "./hostPlayback";
import { followHost, stopFollowing } from "./listenerPlayback";
import { applyRoomQueue, forgetRoomQueue } from "./roomQueue";
import { measureServerClock } from "./serverClock";

type RoomRole = "host" | "listener";
/** Why a room closed; "gone" when it was already closed as this phone came back. */
export type CloseReason = "ended" | "host-left" | "idle" | "gone";

/** Enters the room on the server. The answer has the whole room as it is right now. */
export async function requestRoom(role: RoomRole, sessionId: string): Promise<RoomAnswer> {
  if (!(await sessionSocketService.ready())) return OFFLINE;
  void measureServerClock();
  if (role === "listener") return sessionSocketService.request("listener:join", { sessionId });
  const playback = await currentPlayback();
  return sessionSocketService.request("host:start", { sessionId, playback });
}

/** Shows the room and starts following it. */
export function showRoom(role: RoomRole, session: ActiveSession) {
  const { id: sessionId, roomCode, hostName } = session;
  if (roomCode) usePastRoomStore.getState().remember({ sessionId, roomCode, role, hostName });
  useNearbySessionStore.setState({
    role,
    activeSession: session,
    roomListeners: session.listeners ?? [],
    isConnected: true,
    isHostConnected: role === "host" || session.hostConnected !== false,
    closesAt: role === "host" ? null : closingTime(session.closesInMs),
  });
  applyRoomQueue(session.queue ?? []);
  if (role === "listener") followHost({ ...session, sentAt: session.positionAt });
}

export function showListeners(roomListeners: SessionListener[]) {
  useNearbySessionStore.setState({ roomListeners });
}

let running: Promise<void> | null = null;

/**
 * Brings this phone and the room to the same state after anything that may have
 * been missed: a lost connection, a sleeping app, a song the phone doesn't know.
 * Callers that come while it runs share that run.
 */
export function resyncRoom(): Promise<void> {
  running ??= resync().finally(() => {
    running = null;
  });
  return running;
}

async function resync() {
  const { role, activeSession } = useNearbySessionStore.getState();
  if (!role || !activeSession) return;

  const answer = await requestRoom(role, activeSession.id);
  const now = useNearbySessionStore.getState();
  // → left or changed rooms while waiting
  if (now.role !== role || now.activeSession?.id !== activeSession.id) return;

  if (answer.ok) {
    const room = answer.session ?? activeSession;
    showRoom(role, room);
    // → the host closed the player while offline
    if (role === "host" && room.trackId && !(await currentPlayback())) void shareTrack(null);
  } else if (/not found/i.test(answer.error ?? "")) {
    await closeRoom("gone");
  } else {
    useNearbySessionStore.setState({ isConnected: false });
  }
}

/** Leaves the room on this phone only: no more messages, nothing shown. */
export function forgetRoom({ canRejoin = false } = {}) {
  const { activeSession, resetSession } = useNearbySessionStore.getState();
  if (activeSession) {
    const { forget, startRejoinTime } = usePastRoomStore.getState();
    if (canRejoin) startRejoinTime(activeSession.id);
    else forget(activeSession.id);
  }
  stopFollowing();
  resetPositionSyncSuspension();
  forgetRoomQueue();
  resetSession();
}

/**
 * The listener goes. If they chose to (or tapped by mistake), they can rejoin a
 * private room for a while. Returns false if they weren't listening.
 */
export function stopListening({ canRejoin = true } = {}) {
  const state = useNearbySessionStore.getState();
  if (state.role !== "listener") return false;
  sessionSocketService.emit("listener:leave");
  forgetRoom({ canRejoin });
  if (canRejoin && selectRoomCode(state)) {
    appToast.info("You left the room. You can rejoin for 3 minutes");
  }
  return true;
}

const CLOSE_MESSAGES: Record<RoomRole, Record<CloseReason, string | null>> = {
  host: {
    ended: null,
    "host-left": "Your room closed because you were away for too long",
    idle: "Your room closed because nothing played for 5 minutes",
    gone: "Your room is closed",
  },
  listener: {
    ended: "The host ended this session",
    "host-left": "The room closed because the host didn't come back",
    idle: "The room closed because nothing played for 5 minutes",
    gone: "This room is closed",
  },
};

/** The server closed the room. The host keeps their music; a listener's stops. */
export async function closeRoom(reason: CloseReason = "ended") {
  const state = useNearbySessionStore.getState();
  const { role } = state;
  if (!role) return;
  // → nearby hosting starts and stops by itself, so its host is not told
  const isSilent = role === "host" && !selectRoomCode(state);
  if (role === "host") forgetRoom();
  else await leaveSession({ canRejoin: false });
  const message = CLOSE_MESSAGES[role][reason];
  if (message && !isSilent) appToast.info(message);
}

/** Leaves as a listener and stops the room's music. */
export async function leaveSession({ canRejoin = true } = {}) {
  if (!stopListening({ canRejoin })) return;
  // → at once, so the room's song never counts as this person's own music
  usePlayerStore.getState().setActiveTrack(null);
  await stopPlayer();
}
