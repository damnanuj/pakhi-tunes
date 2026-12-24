import { useEffect } from "react";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { sessionSocketService } from "../services/sessionSocket.service";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import { closingTime, type SessionListener, type SessionQueueTrack } from "../types/session.types";
import { applyRoomQueue, mirrorRoomQueue } from "../sync/roomQueue";
import { closeRoom, showListeners, type CloseReason } from "../sync/roomSync";

/** What the server tells everyone in the room: members, queue, host status and the end. */
export function useRoomEvents() {
  useEffect(
    () =>
      sessionSocketService.listen({
        "session:listeners": (news: { listeners: SessionListener[] }) =>
          showListeners(news.listeners),
        "session:queueUpdated": (news: { queue: SessionQueueTrack[] }) =>
          applyRoomQueue(news.queue),
        "session:hostConnection": (news: { connected: boolean; closesInMs?: number | null }) =>
          useNearbySessionStore.setState({
            isHostConnected: news.connected,
            closesAt: closingTime(news.closesInMs),
          }),
        "session:ended": (news: { sessionId: string; reason?: CloseReason }) => {
          // → a late message about an earlier room
          if (news.sessionId !== useNearbySessionStore.getState().activeSession?.id) return;
          void closeRoom(news.reason);
        },
      }),
    []
  );

  useEffect(
    () =>
      usePlayerStore.subscribe((state, before) => {
        if (state.activeTrack !== before.activeTrack) mirrorRoomQueue();
      }),
    []
  );
}
