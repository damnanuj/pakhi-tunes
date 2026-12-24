import { useEffect, useRef } from "react";
import { isListenerMode } from "src/features/NearbySession/store/nearbySessionStore";
import { getUpNextSongs } from "../services/upNext.service";
import { usePlayerStore } from "../store/playerStore";

/** Refill when this many songs or fewer are left after the current one. */
const REFILL_WHEN_LEFT = 5;
/** Radio queues stop growing here. */
const MAX_QUEUE_LENGTH = 200;

/**
 * Keeps a recommendations queue going: near the end, fetch more songs seeded
 * by what is playing now (so the radio follows the listener's mood) and
 * append them. One attempt per playing song, so a failure never loops and the
 * next song tries again.
 */
export function useUpNextRefill() {
  const attemptRef = useRef<string | null>(null);
  // → the radio (its seed song) a refill is running for
  const inFlightSeedRef = useRef<string | null>(null);

  const radioSeed = usePlayerStore((s) =>
    s.queueSource?.type === "recommendations" ? s.queueSource.seedSongId : null
  );
  const queueLength = usePlayerStore((s) => s.queue.length);
  const queueIndex = usePlayerStore((s) => s.queueIndex);
  const activeTrackId = usePlayerStore((s) => s.activeTrack?.id ?? null);

  useEffect(() => {
    if (!radioSeed || !activeTrackId || isListenerMode()) return;
    if (queueLength <= 1 || queueLength >= MAX_QUEUE_LENGTH) return;
    if (queueLength - 1 - queueIndex > REFILL_WHEN_LEFT) {
      // → plenty left (a new radio, or one that was refilled): start over
      attemptRef.current = null;
      return;
    }
    const attempt = `${radioSeed}:${queueLength}:${activeTrackId}`;
    if (attemptRef.current === attempt || inFlightSeedRef.current === radioSeed) return;

    attemptRef.current = attempt;
    inFlightSeedRef.current = radioSeed;
    const queuedIds = usePlayerStore.getState().queue.map((s) => s.id);

    void getUpNextSongs(activeTrackId, queuedIds)
      .then((songs) => {
        const latest = usePlayerStore.getState();
        // → another radio may have started meanwhile: these songs don't belong there
        if (latest.queueSource?.type !== "recommendations") return;
        if (latest.queueSource.seedSongId !== radioSeed) return;
        latest.appendRecommendedSongs(songs);
      })
      .catch(() => {
        // → keep playing what is queued; the next song tries again
      })
      .finally(() => {
        if (inFlightSeedRef.current === radioSeed) inFlightSeedRef.current = null;
      });
  }, [radioSeed, activeTrackId, queueLength, queueIndex]);
}
