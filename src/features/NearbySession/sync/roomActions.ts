import { appToast } from "src/components/toast/appToastHelpers";
import { getAuthToken } from "src/features/auth/store/authStore";
import { endPlay } from "src/features/listening/services/listeningTracker";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { decodeHtmlEntities } from "src/utils/functions/decodeHtmlEntities";
import type { ArtistSong } from "src/types/artistSongs.types";
import {
  createPrivateRoom,
  fetchSessionByCode,
  startNearbySession,
  stopHostSession,
} from "../services/session.service";
import { sessionSocketService } from "../services/sessionSocket.service";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import {
  artistSongToSessionQueuePayload,
  sessionHasPlayableTrack,
  type NearbySession,
} from "../types/session.types";
import { getCurrentCoordinates } from "../utils/locationPermission";
import { currentPlayback } from "./hostPlayback";
import { applyRoomQueue } from "./roomQueue";
import { forgetRoom, leaveSession, requestRoom, showRoom, stopListening } from "./roomSync";

const SLOW_CONNECT_MS = 5_000;
const END_TIMEOUT_MS = 4_000;

function fail(message: string) {
  appToast.error(message);
  return false;
}

/** Connects before something the person tapped, and says so when the server is still starting. */
async function connectForUser() {
  const notice = setTimeout(
    () => appToast.info("Starting the room server…"),
    SLOW_CONNECT_MS
  );
  await sessionSocketService.ready();
  clearTimeout(notice);
}

let last: Promise<unknown> = Promise.resolve();

/** Opening and joining run one after another, because a person has at most one room. */
function inTurn<T>(action: () => Promise<T>): Promise<T> {
  const run = last.then(action);
  last = run.catch(() => {});
  return run;
}

/** Ends the hosted room. The server answers once the listeners know; without a socket the API ends it. */
async function endHostedRoom(sessionId: string) {
  const answer = await sessionSocketService.request("host:stop", {}, END_TIMEOUT_MS);
  // → if this fails too, the server closes the room by itself after a few minutes
  if (!answer.ok) await stopHostSession(sessionId).catch(() => {});
}

export async function stopRoom() {
  const { role, activeSession } = useNearbySessionStore.getState();
  if (role !== "host" || !activeSession) return;
  await endHostedRoom(activeSession.id);
  if (useNearbySessionStore.getState().activeSession?.id === activeSession.id) forgetRoom();
}

async function leaveCurrentRoom() {
  await stopRoom();
  await leaveSession();
}

export function createRoom() {
  if (!getAuthToken()) return Promise.resolve(fail("Sign in required to create a room"));
  if (useNearbySessionStore.getState().role === "listener") {
    return Promise.resolve(fail("Leave your current session before creating a room"));
  }

  const connection = connectForUser();
  return inTurn(async () => {
    const playback = await currentPlayback();
    const [session] = await Promise.all([
      createPrivateRoom(playback ?? { playing: false, positionMs: 0 }).catch(() => null),
      connection,
    ]);
    if (!session) return fail("Could not create room");

    const answer = await requestRoom("host", session.id);
    if (!answer.ok) {
      // → a room without a connection can't play anything to anyone
      await stopHostSession(session.id).catch(() => {});
      forgetRoom();
      return fail(answer.error ?? "Could not start room sync");
    }
    showRoom("host", answer.session ?? session);
    return true;
  });
}

export function joinSession(session: Pick<NearbySession, "id">) {
  const connection = connectForUser();
  return inTurn(async () => {
    await leaveCurrentRoom();
    await connection;
    const answer = await requestRoom("listener", session.id);
    if (!answer.ok || !answer.session) {
      return fail(answer.error ?? "Could not join session");
    }
    // → from here on the room decides what plays, not this phone's own queue
    endPlay();
    usePlayerStore.getState().clearQueue();
    showRoom("listener", answer.session);
    return true;
  });
}

export async function joinByCode(code: string) {
  if (!/^\d{4}$/.test(code)) return fail("Enter a valid 4-digit room code");
  sessionSocketService.connect();
  const session = await fetchSessionByCode(code).catch(() => null);
  return session ? joinSession(session) : fail("Room not found");
}

/** Lets people nearby listen along. Quiet: it starts by itself and tries again with the next song. */
export function startNearby() {
  return inTurn(async () => {
    const canStart = () => useNearbySessionStore.getState().role === null;
    if (!canStart()) return;
    const [place, playback] = await Promise.all([getCurrentCoordinates(), currentPlayback()]);
    if (!place || !playback) return;

    const session = await startNearbySession({ ...playback, ...place }).catch(() => null);
    if (!session) return;
    const answer = await requestRoom("host", session.id);
    if (answer.ok && canStart()) showRoom("host", answer.session ?? session);
  });
}

/** A song a private-room listener taps goes into the room queue. True if this handled the tap. */
export async function addToRoomQueue(song: ArtistSong): Promise<boolean> {
  const { role, activeSession } = useNearbySessionStore.getState();
  if (role !== "listener" || activeSession?.visibility !== "private") return false;

  if (!sessionHasPlayableTrack(activeSession)) {
    appToast.error("Wait for the host to start a song first");
    return true;
  }
  const answer = await sessionSocketService.request(
    "listener:queueAdd",
    artistSongToSessionQueuePayload(song)
  );
  if (!answer.ok) {
    appToast.error(answer.error ?? "Could not add to room queue");
    return true;
  }
  if (answer.queue) applyRoomQueue(answer.queue);
  appToast.info(`Added "${decodeHtmlEntities(song.name)}" to room queue`);
  return true;
}

/** The host starts a song from the room queue. Returns it, or null if that failed. */
export async function takeRoomQueueItem(queueItemId: string) {
  const answer = await sessionSocketService.request("host:queuePlayNow", { queueItemId });
  if (!answer.ok || !answer.item) {
    appToast.error(answer.error ?? "Could not play song");
    return null;
  }
  if (answer.queue) applyRoomQueue(answer.queue);
  return answer.item;
}

/**
 * Forgets the room and closes the connection at once, without waiting for the
 * server. The connection is signed in as one account, so the next needs its own.
 */
export function dropRoom() {
  // → sent before the connection closes; if it gets lost, the server ends the room later
  if (useNearbySessionStore.getState().role === "host") sessionSocketService.emit("host:stop");
  stopListening();
  forgetRoom();
  useNearbySessionStore.getState().setNearbySessions([]);
  sessionSocketService.disconnect();
}

/** Same, but a host first waits until the server has ended the room for its listeners. */
export async function leaveRoom() {
  const room = useNearbySessionStore.getState().activeSession?.id;
  await stopRoom();
  // → took so long that the phone was cleaned meanwhile: a newer room is not ours to close
  const current = useNearbySessionStore.getState().activeSession;
  if (!current || current.id === room) dropRoom();
}
