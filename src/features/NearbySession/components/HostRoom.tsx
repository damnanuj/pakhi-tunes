import { useCallback, useState } from "react";
import { Share } from "react-native";
import { useRouter } from "expo-router";
import { Copy, Music, Share2 } from "@tamagui/lucide-icons";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import { appToast } from "src/components/toast/appToastHelpers";
import { usePlayback } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import { stopRoom, takeRoomQueueItem } from "../sync/roomActions";
import {
  sessionQueueTrackToArtistSong,
  type ActiveSession,
  type SessionQueueTrack,
} from "../types/session.types";
import NearbySessionCard from "./NearbySessionCard";
import RoomBox from "./RoomBox";
import RoomButton from "./RoomButton";
import RoomMembersList from "./RoomMembersList";
import RoomQueueList from "./RoomQueueList";
import RoomStatusBanner from "./RoomStatusBanner";

/** Opens the phone's share sheet. Closing it without sharing is fine. */
function share(message: string) {
  return Share.share({ message }).catch(() => {});
}

function RoomCodeBox({ code }: { code: string }) {
  const handleCopy = async () => {
    await share(code);
    appToast.info("Room code ready to share");
  };

  return (
    <RoomBox items="center" gap={verticalScale(10)} py={verticalScale(20)}>
      <MyText fontSize={moderateScale(12)} weight="600" color={themeColors.dark.textMuted}>
        Your room code
      </MyText>
      <MyText
        fontSize={moderateScale(40)}
        weight="800"
        color={themeColors.dark.accent}
        style={{ letterSpacing: moderateScale(8) }}
      >
        {code}
      </MyText>
      <XStack gap={scale(10)} mt={verticalScale(4)}>
        <RoomButton label="Copy" icon={Copy} onPress={handleCopy} tone="plain" size="small" />
        <RoomButton
          label="Share"
          icon={Share2}
          onPress={() => share(`Join my Pakhi Tunes room with code: ${code}`)}
          size="small"
        />
      </XStack>
    </RoomBox>
  );
}

/** The song on the host's own player, or a way to pick one. */
function HostSong({ room, listenerCount }: { room: ActiveSession; listenerCount: number }) {
  const router = useRouter();
  const track = usePlayerStore((s) => s.activeTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  if (!track) {
    return (
      <RoomBox>
        <MyText
          fontSize={moderateScale(13)}
          weight="500"
          color={themeColors.dark.textMuted}
          textAlign="center"
        >
          No song is playing yet. Pick something from Home to start the session.
        </MyText>
        <RoomButton
          label="Play a song"
          icon={Music}
          onPress={() => router.push("/(tabs)/home")}
        />
      </RoomBox>
    );
  }

  return (
    <NearbySessionCard
      session={{
        ...room,
        trackTitle: track.title,
        trackArtist: track.artist,
        trackArtwork: track.artworkUrl,
        playing: isPlaying,
      }}
      showAction={false}
      listenerCountOverride={listenerCount}
    />
  );
}

/** What the host of a private room sees. */
export default function HostRoom({ room }: { room: ActiveSession }) {
  const listeners = useNearbySessionStore((s) => s.roomListeners);
  const queue = useNearbySessionStore((s) => s.roomQueue);
  const { playSongNow } = usePlayback();
  const [isStartingSong, setIsStartingSong] = useState(false);

  const handlePlayQueueItem = useCallback(
    async (item: SessionQueueTrack) => {
      if (isStartingSong) return;
      setIsStartingSong(true);
      try {
        const taken = await takeRoomQueueItem(item.queueItemId);
        if (taken) await playSongNow(sessionQueueTrackToArtistSong(taken));
      } finally {
        setIsStartingSong(false);
      }
    },
    [isStartingSong, playSongNow]
  );

  return (
    <YStack gap={verticalScale(16)}>
      <RoomStatusBanner />
      <RoomCodeBox code={room.roomCode ?? ""} />
      <RoomMembersList listeners={listeners} />
      <HostSong room={room} listenerCount={listeners.length} />
      <RoomQueueList queue={queue} onPlayItem={handlePlayQueueItem} />
      <RoomButton label="End Room" busyLabel="Ending room…" onPress={stopRoom} tone="danger" />
    </YStack>
  );
}
