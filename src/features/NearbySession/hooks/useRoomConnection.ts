import { useEffect } from "react";
import NetInfo from "@react-native-community/netinfo";
import { AppState } from "react-native";
import { Event, useTrackPlayerEvents } from "react-native-track-player";
import { ENV } from "src/utils/constants/env";
import { sessionSocketService } from "../services/sessionSocket.service";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import { resyncRoom } from "../sync/roomSync";
import { isClockOld, measureServerClock } from "../sync/serverClock";

/** After an unanswered or failed sync, the next try waits this long. */
const RESYNC_GAP_MS = 5_000;

let resyncedAt = 0;

/** Reconnects or syncs again if this phone fell out of its room. Cheap when all is well. */
function keepInRoom() {
  const { role, isConnected } = useNearbySessionStore.getState();
  if (!role) return;
  if (isConnected && sessionSocketService.isConnected()) {
    // → also notices a connection that died silently
    if (isClockOld()) void measureServerClock();
    return;
  }
  sessionSocketService.connect();
  if (Date.now() - resyncedAt < RESYNC_GAP_MS) return;
  resyncedAt = Date.now();
  void resyncRoom();
}

/** The room server sleeps when nobody uses it; this wakes it before it is needed. */
function wakeServer() {
  // → only a wake-up call: an unreachable server is handled when connecting
  void fetch(`${ENV.SOCKET_URL}/health`).catch(() => {});
}

/**
 * Keeps this phone in its room. Timers stop while the screen is off, so this
 * also reacts to what still arrives then: player, network and socket events.
 */
export function useRoomConnection() {
  const isInRoom = useNearbySessionStore((s) => s.role !== null);

  useTrackPlayerEvents([Event.PlaybackProgressUpdated, Event.PlaybackState], keepInRoom);

  useEffect(() => {
    wakeServer();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      wakeServer();
      // → a sleeping app may have missed anything, even the end of the room
      void resyncRoom();
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!isInRoom) return;

    const stopListening = sessionSocketService.listen({
      connect: () => void resyncRoom(),
      disconnect: () => {
        useNearbySessionStore.setState({ isConnected: false });
        sessionSocketService.connect();
      },
      "session:resync": () => void resyncRoom(),
    });

    let network: string | null = null;
    const stopNetwork = NetInfo.addEventListener(({ type, isConnected }) => {
      const hasChanged = network !== null && network !== type;
      network = type;
      // → a connection never survives the move between Wi-Fi and mobile data
      if (isConnected) sessionSocketService.connect({ fresh: hasChanged });
    });

    return () => {
      stopListening();
      stopNetwork();
    };
  }, [isInRoom]);
}
