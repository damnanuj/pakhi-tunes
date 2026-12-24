import { sessionSocketService } from "../services/sessionSocket.service";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import { endHostSession } from "./endHostSession";
import { leaveListenerSessionIfActive } from "./leaveListenerSession";

/**
 * Forget the room and close the socket at once, without waiting for the server.
 * The socket is signed in as one account, so the next account needs its own.
 */
export function dropRoom() {
  const { role } = useNearbySessionStore.getState();
  // → sent before the socket closes; if it gets lost, the server ends the room later
  if (role === "host") void sessionSocketService.emitHostStop();
  leaveListenerSessionIfActive();

  const store = useNearbySessionStore.getState();
  store.resetSession();
  store.setNearbySessions([]);
  sessionSocketService.disconnect();
}

/** Same, but a host first waits until the server has ended the room for its listeners. */
export async function leaveRoom() {
  const { role, activeSession } = useNearbySessionStore.getState();
  if (role === "host" && activeSession?.id) {
    await endHostSession(activeSession.id);
    // → took too long and the phone was already cleaned: a newer room is not ours to close
    if (useNearbySessionStore.getState().activeSession?.id !== activeSession.id) return;
    useNearbySessionStore.getState().resetSession();
  }
  dropRoom();
}
