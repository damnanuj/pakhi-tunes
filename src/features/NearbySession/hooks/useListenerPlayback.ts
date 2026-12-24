import { useEffect } from "react";
import { Event, useTrackPlayerEvents } from "react-native-track-player";
import { sessionSocketService } from "../services/sessionSocket.service";
import { isListenerMode, useNearbySessionStore } from "../store/nearbySessionStore";
import { followHost, match, onPlayerState, type HostNews } from "../sync/listenerPlayback";
import { resyncRoom } from "../sync/roomSync";

/** Passes what the host and this phone's player do on to listenerPlayback. */
export function useListenerPlayback() {
  useTrackPlayerEvents([Event.PlaybackState, Event.PlaybackProgressUpdated], (event) => {
    if (event.type === Event.PlaybackState) onPlayerState(event.state);
    else if (isListenerMode()) void match();
  });

  useEffect(
    () =>
      sessionSocketService.listen({
        "session:trackChange": (news: HostNews) => followHost(news),
        "session:play": (news: HostNews) => followHost({ ...news, playing: true }),
        "session:pause": (news: HostNews) => followHost({ ...news, playing: false }),
        "session:seek": (news: HostNews) => followHost(news),
        "session:heartbeat": (news: HostNews) => {
          // → the host plays another song than this phone knows: a message was missed
          const { activeSession } = useNearbySessionStore.getState();
          if (news.trackId && news.trackId !== activeSession?.trackId) void resyncRoom();
          else followHost(news, { isHeartbeat: true });
        },
      }),
    []
  );
}
