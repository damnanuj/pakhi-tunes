import { useEffect } from "react";
import { Event, State, useTrackPlayerEvents } from "react-native-track-player";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import { sendHeartbeat, sharePause, sharePlay, shareProgress } from "../sync/hostPlayback";

const TIMER_MS = 3_000;

/** Passes everything the host's player does on to the room. */
export function useHostPlayback() {
  const isHost = useNearbySessionStore((s) => s.role === "host");

  useTrackPlayerEvents(
    [Event.PlaybackState, Event.PlaybackProgressUpdated, Event.RemoteDuck],
    (event) => {
      if (event.type === Event.PlaybackProgressUpdated) {
        void shareProgress();
      } else if (event.type === Event.RemoteDuck) {
        // → a phone call or another app takes the sound
        if (event.paused) void sharePause();
      } else if (event.state === State.Playing) {
        void sharePlay();
      } else if (event.state === State.Paused || event.state === State.Ended) {
        void sharePause();
      }
    }
  );

  useEffect(() => {
    if (!isHost) return;
    const timer = setInterval(() => void sendHeartbeat(), TIMER_MS);
    return () => clearInterval(timer);
  }, [isHost]);
}
