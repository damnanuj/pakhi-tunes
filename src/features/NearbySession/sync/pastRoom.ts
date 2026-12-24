import { fetchMySession, fetchSessionByCode, stopHostSession } from "../services/session.service";
import { usePastRoomStore, type PastRoom } from "../store/pastRoomStore";
import { closingTime } from "../types/session.types";

export type OpenPastRoom = PastRoom & {
  /** Phone time at which the room closes, or null while its host is there. */
  closesAt: number | null;
};

/** The past room if it is still open; otherwise it is forgotten. Fails without internet. */
export async function findPastRoom(): Promise<OpenPastRoom | null> {
  const { room, forget } = usePastRoomStore.getState();
  if (!room) return null;
  const session =
    room.role === "host" ? await fetchMySession() : await fetchSessionByCode(room.roomCode);
  // → a new room may have the same code
  if (session?.id === room.sessionId && session.roomCode === room.roomCode) {
    return { ...room, closesAt: closingTime(session.closesInMs) };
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
