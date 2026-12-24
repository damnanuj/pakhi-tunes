import { waitForListeningReports } from "src/features/listening/services/listeningTracker";
import { leaveRoom } from "src/features/NearbySession/sync/roomActions";
import { unlinkDeviceUser } from "src/features/notifications/services/deviceRegistration";
import { stopPlayer } from "src/features/Player/playerCleanup";
import { useAuthStore } from "../store/authStore";

/** A slow or missing connection never keeps someone signed in longer than this. */
const LOGOUT_WAIT_MS = 5_000;

/** What the server should still hear from this account, while its login works. */
async function sayGoodbye() {
  // → first: a stopped player also stops Listen Together from opening a new nearby session
  await stopPlayer();
  await Promise.allSettled([waitForListeningReports(), leaveRoom(), unlinkDeviceUser()]);
}

let running: Promise<void> | null = null;

/** Logs out. The phone itself is cleaned by watchAccountChange (accountCleanup.ts). */
export function logOut() {
  running ??= Promise.race([
    sayGoodbye().catch((error) => console.warn("Logout: could not reach the server", error)),
    new Promise<void>((resolve) => setTimeout(resolve, LOGOUT_WAIT_MS)),
  ]).then(() => {
    running = null;
    useAuthStore.getState().logout();
  });
  return running;
}
