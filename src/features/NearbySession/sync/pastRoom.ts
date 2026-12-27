import { fetchMySession, fetchSessionByCode, stopHostSession } from "../services/session.service";
import { usePastRoomStore, type PastRoom } from "../store/pastRoomStore";
import { closingTime } from "../types/session.types";

export type OpenPastRoom = PastRoom & {
  /** Phone time at which it is too late to go back, or null while there is no limit. */
  closesAt: number | null;
};

/** The first of two moments; null means it doesn't come. */
function earliest(a: number | null, b: number | null) {
  return a === null || b === null ? (a ?? b) : Math.min(a, b);
}

function askServer({ role, roomCode }: PastRoom) {
  return role === "host" ? fetchMySession() : fetchSessionByCode(roomCode);
}

/** The past room if there is still a way back; otherwise it is forgotten. Fails without internet. */
export async function findPastRoom(): Promise<OpenPastRoom | null> {
  const { room, forget } = usePastRoomStore.getState();
  if (!room) return null;
  const { rejoinUntil = null } = room;
  const isTooLate = rejoinUntil !== null && rejoinUntil <= Date.now();
  const session = isTooLate ? null : await askServer(room);
  // → a new room may have the same code
  if (session?.id === room.sessionId && session.roomCode === room.roomCode) {
    return { ...room, closesAt: earliest(closingTime(session.closesInMs), rejoinUntil) };
  }
  forget(room.sessionId);
  return null;
}

/** A host ends the past room for everyone; a listener just doesn't go back. */
export async function dismissPastRoom({ role, sessionId }: PastRoom) {
  // → if this fails, the server closes the room by itself after a few minutes
  if (role === "host") await stopHostSession(sessionId).catch(() => {});
  usePastRoomStore.getState().forget(sessionId);
}
