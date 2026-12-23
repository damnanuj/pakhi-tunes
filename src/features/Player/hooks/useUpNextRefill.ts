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
 * append them. One attempt per queue length, so a failure never loops.
 */
export function useUpNextRefill() {
  const attemptedForLengthRef = useRef<number | null>(null);

  const isRadio = usePlayerStore((s) => s.queueSource?.type === "recommendations");
  const queueLength = usePlayerStore((s) => s.queue.length);
  const queueIndex = usePlayerStore((s) => s.queueIndex);
  const activeTrackId = usePlayerStore((s) => s.activeTrack?.id ?? null);

  useEffect(() => {
    if (!isRadio || !activeTrackId || isListenerMode()) return;
    if (queueLength <= 1 || queueLength >= MAX_QUEUE_LENGTH) return;
    if (queueLength - 1 - queueIndex > REFILL_WHEN_LEFT) return;
    if (attemptedForLengthRef.current === queueLength) return;

    attemptedForLengthRef.current = queueLength;
    const queuedIds = usePlayerStore.getState().queue.map((s) => s.id);

    void getUpNextSongs(activeTrackId, queuedIds)
      .then((songs) => {
        const latest = usePlayerStore.getState();
        if (latest.queueSource?.type !== "recommendations") return;
        latest.appendRecommendedSongs(songs);
      })
      .catch(() => {
        // → keep playing what is queued; next length change can try again
      });
  }, [isRadio, activeTrackId, queueLength, queueIndex]);
}
