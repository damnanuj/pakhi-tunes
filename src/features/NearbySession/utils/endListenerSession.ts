import { stopPlayer } from "src/features/Player/playerCleanup";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { leaveListenerSessionIfActive } from "./leaveListenerSession";

let inFlight: Promise<boolean> | null = null;

async function runTeardown(): Promise<boolean> {
  if (!leaveListenerSessionIfActive()) return false;

  usePlayerStore.getState().setActiveTrack(null);
  usePlayerStore.getState().resetPlayback();
  usePlayerStore.getState().setPlaybackLoading(false);

  try {
    await stopPlayer();
  } catch {
    // Store state is already cleared; a failed native reset must not leave the
    // listener stuck in a room that no longer exists.
  }

  return true;
}

/**
 * Leave the current listener session and clear playback.
 *
 * Idempotent and safe to call from competing paths (session:ended, a failed
 * rejoin, foreground revalidation, manual leave); concurrent callers share one
 * teardown and later calls no-op once the role is cleared.
 */
export function endListenerSession(): Promise<boolean> {
  if (inFlight) return inFlight;

  inFlight = runTeardown().finally(() => {
    inFlight = null;
  });

  return inFlight;
}
