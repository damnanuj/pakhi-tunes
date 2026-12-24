import { useState } from "react";
import { YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import { leaveSession } from "../sync/roomSync";
import { sessionHasPlayableTrack, type ActiveSession } from "../types/session.types";
import NearbySessionCard from "./NearbySessionCard";
import RoomBox from "./RoomBox";
import RoomButton from "./RoomButton";
import RoomQueueList from "./RoomQueueList";
import RoomStatusBanner from "./RoomStatusBanner";

function RoomSong({ room }: { room: ActiveSession }) {
  const listenerCount = useNearbySessionStore((s) => s.roomListeners.length);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleLeave = async () => {
    setIsLeaving(true);
    await leaveSession().finally(() => setIsLeaving(false));
  };

  return (
    <>
      <NearbySessionCard
        session={room}
        onLeave={() => void handleLeave()}
        isLeaving={isLeaving}
        isActiveSession
        listenerCountOverride={listenerCount}
      />
      <MyText
        fontSize={moderateScale(12)}
        weight="500"
        color={themeColors.dark.textMuted}
        textAlign="center"
      >
        Tap any song to add it next without leaving the room.
      </MyText>
    </>
  );
}

function WaitingForMusic() {
  return (
    <RoomBox items="center" py={verticalScale(20)}>
      <MyText
        fontSize={moderateScale(15)}
        weight="700"
        color={themeColors.dark.onSurface}
        textAlign="center"
      >
        Waiting for music
      </MyText>
      <MyText
        fontSize={moderateScale(13)}
        weight="500"
        color={themeColors.dark.textMuted}
        textAlign="center"
      >
        No song is being played. You’ll sync automatically when the host starts one.
      </MyText>
      <RoomButton
        label="Exit room"
        busyLabel="Leaving…"
        onPress={leaveSession}
        tone="danger"
        style={{ marginTop: verticalScale(4), paddingHorizontal: scale(20) }}
      />
    </RoomBox>
  );
}

/** What someone who joined a private room sees. */
export default function ListenerRoom({ room }: { room: ActiveSession }) {
  const queue = useNearbySessionStore((s) => s.roomQueue);

  return (
    <YStack gap={verticalScale(16)}>
      <RoomStatusBanner />
      {sessionHasPlayableTrack(room) ? <RoomSong room={room} /> : <WaitingForMusic />}
      <RoomQueueList queue={queue} />
    </YStack>
  );
}
