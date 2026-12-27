import { useQuery } from "@tanstack/react-query";
import { useAuth } from "src/features/auth/hooks/useAuth";
import { selectRoomCode, useNearbySessionStore } from "../store/nearbySessionStore";
import { usePastRoomStore } from "../store/pastRoomStore";
import { findPastRoom, type OpenPastRoom } from "../sync/pastRoom";

const CHECK_MS = 30_000;
const MIN_CHECK_MS = 5_000;

/** Now and then, and right after the room should have closed. */
function nextCheckMs(room: OpenPastRoom | null | undefined) {
  if (!room?.closesAt) return CHECK_MS;
  return Math.min(CHECK_MS, Math.max(MIN_CHECK_MS, room.closesAt - Date.now() + 1_000));
}

/** The room this person was in before, as long as they can go back and are not in another. */
export function usePastRoom(): OpenPastRoom | null {
  const { isAuthenticated } = useAuth();
  const past = usePastRoomStore((s) => s.room);
  const isInRoom = useNearbySessionStore((s) => s.role === "listener" || selectRoomCode(s) !== null);
  const isWanted = isAuthenticated && !isInRoom && past !== null;

  const { data } = useQuery({
    queryKey: ["pastRoom", past?.sessionId, past?.rejoinUntil],
    queryFn: findPastRoom,
    enabled: isWanted,
    gcTime: 0,
    refetchInterval: ({ state }) => nextCheckMs(state.data),
  });
  return isWanted ? (data ?? null) : null;
}
