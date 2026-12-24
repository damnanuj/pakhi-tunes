import { useEffect } from "react";
import { Event, useTrackPlayerEvents } from "react-native-track-player";
import type { RepeatMode } from "src/features/Player/types";
import { sessionSocketService } from "../services/sessionSocket.service";
import { isListenerMode, useNearbySessionStore } from "../store/nearbySessionStore";
import { resyncRoom } from "../sync/roomSync";
import type { NearbySession, RoomPlayback } from "../types/session.types";
import {
  applyRemoteHeartbeat,
  applyRemotePause,
  applyRemotePlay,
  applyRemoteSeek,
  applyRemoteTrackChange,
  correctListenerDrift,
} from "../sync/listenerPlayback";

type HostNews = {
  positionMs: number;
  playing: boolean;
  trackId?: string;
  sentAt?: number;
  repeatMode?: RepeatMode;
};

function patchSession(patch: Partial<NearbySession>) {
  const { activeSession } = useNearbySessionStore.getState();
  if (activeSession) {
    useNearbySessionStore.setState({ activeSession: { ...activeSession, ...patch } });
  }
}

/** Makes a listener's player do what the host's player does. */
export function useListenerPlayback() {
  const isListener = useNearbySessionStore((s) => s.role === "listener");

  useTrackPlayerEvents([Event.PlaybackProgressUpdated], (event) => {
    if (isListenerMode()) void correctListenerDrift(Math.round(event.position * 1000));
  });

  useEffect(() => {
    if (!isListener) return;
    return sessionSocketService.listen({
      "session:trackChange": (news: RoomPlayback & { sentAt?: number }) => {
        const { trackId, trackTitle, trackArtist, trackArtwork, trackUri, trackDuration } = news;
        patchSession({
          trackId,
          trackTitle,
          trackArtist,
          trackArtwork,
          trackUri,
          trackDuration,
          playing: news.playing,
        });
        void applyRemoteTrackChange(news);
      },
      "session:play": (news: HostNews) => {
        patchSession({ playing: true });
        void applyRemotePlay(news.positionMs, news.sentAt, news.repeatMode);
      },
      "session:pause": (news: HostNews) => {
        patchSession({ playing: false });
        void applyRemotePause(news.positionMs, news.repeatMode);
      },
      "session:seek": (news: HostNews) =>
        void applyRemoteSeek(news.positionMs, news.sentAt, news.repeatMode),
      "session:heartbeat": (news: HostNews) => {
        // → the host plays another song than this phone knows: a message was missed
        const { activeSession } = useNearbySessionStore.getState();
        if (news.trackId && news.trackId !== activeSession?.trackId) void resyncRoom();
        else void applyRemoteHeartbeat(news);
      },
    });
  }, [isListener]);
}
