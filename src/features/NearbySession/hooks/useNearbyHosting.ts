import { useEffect } from "react";
import { AppState } from "react-native";
import { useAuth } from "src/features/auth/hooks/useAuth";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { selectRoomCode, useNearbySessionStore } from "../store/nearbySessionStore";
import { sendHeartbeat } from "../sync/hostPlayback";
import { startNearby, stopRoom } from "../sync/roomActions";
import { getCurrentCoordinates } from "../utils/locationPermission";

const LOCATION_INTERVAL_MS = 30_000;

async function shareLocation() {
  // → location is only used while the app is open
  if (AppState.currentState !== "active") return;
  const place = await getCurrentCoordinates();
  if (place) await sendHeartbeat({ now: true, place });
}

/** With "nearby listening" on, music that plays here can be joined by people around. */
export function useNearbyHosting() {
  const { isAuthenticated, user } = useAuth();
  const isWanted = isAuthenticated && Boolean(user?.discoverable);
  const trackId = usePlayerStore((s) => s.activeTrack?.id);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const role = useNearbySessionStore((s) => s.role);
  const isPrivateRoom = useNearbySessionStore((s) => selectRoomCode(s) !== null);
  const isHostingNearby = role === "host" && !isPrivateRoom;

  useEffect(() => {
    // → only with music on: a session that closed because nothing played stays closed
    if (isWanted && isPlaying && role === null) void startNearby();
    if (isHostingNearby && (!isWanted || !trackId)) void stopRoom();
  }, [isHostingNearby, isPlaying, isWanted, role, trackId]);

  useEffect(() => {
    if (!isHostingNearby) return;
    const timer = setInterval(() => void shareLocation(), LOCATION_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isHostingNearby]);
}
