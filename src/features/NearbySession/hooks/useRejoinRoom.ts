import { useCallback } from "react";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import type { PastRoom } from "../store/pastRoomStore";
import { joinSession, reopenRoom } from "../sync/roomActions";
import { takeNextRoomSong } from "../sync/roomQueue";
import {
  roomTrackToArtistSong,
  sessionHasPlayableTrack,
  type ActiveSession,
} from "../types/session.types";

/** This close to its end, a song counts as finished. */
const SONG_END_MS = 3_000;

/** What a returning host plays: the room's song from where it is now, or the next one if it is over. */
function songToContinue(room: ActiveSession) {
  // → music the host started before coming back stays
  if (!sessionHasPlayableTrack(room) || usePlayerStore.getState().activeTrack) return null;
  const isOver = room.trackDuration > 0 && room.positionMs > room.trackDuration - SONG_END_MS;
  if (!isOver) return { song: roomTrackToArtistSong(room), startMs: room.positionMs };
  return { song: takeNextRoomSong() ?? roomTrackToArtistSong(room), startMs: 0 };
}

/** Takes this person back into the room they were in. For a host, the song continues too. */
export function useRejoinRoom() {
  const { playSongNow } = usePlayback();

  return useCallback(
    async ({ role, sessionId }: PastRoom) => {
      if (role === "listener") return joinSession({ id: sessionId });
      const room = await reopenRoom(sessionId);
      if (!room) return false;
      const next = songToContinue(room);
      if (next) void playSongNow(next.song, next.startMs);
      return true;
    },
    [playSongNow]
  );
}
