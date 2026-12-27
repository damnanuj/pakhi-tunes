import { DoorOpen } from "@tamagui/lucide-icons";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { useCountdown } from "../hooks/useCountdown";
import { usePastRoom } from "../hooks/usePastRoom";
import { useRejoinRoom } from "../hooks/useRejoinRoom";
import { dismissPastRoom } from "../sync/pastRoom";
import RoomBox from "./RoomBox";
import RoomButton from "./RoomButton";

type RejoinRoomCardProps = {
  bottomGap?: number;
  onRejoined?: () => void;
};

function describe(isHost: boolean, hostName: string, timeLeft: string | null) {
  if (isHost) return timeLeft ? `Your room closes in ${timeLeft}` : "Your room is still open";
  return timeLeft
    ? `${hostName} is away · closes in ${timeLeft}`
    : `${hostName}'s room is still open`;
}

/** After the app was closed in a private room: the way back in, for as long as the room is open. */
export default function RejoinRoomCard({ bottomGap = 0, onRejoined }: RejoinRoomCardProps) {
  const room = usePastRoom();
  const timeLeft = useCountdown(room?.closesAt ?? null);
  const rejoin = useRejoinRoom();
  if (!room) return null;

  const isHost = room.role === "host";
  const handleRejoin = async () => {
    if (await rejoin(room)) onRejoined?.();
  };

  return (
    <RoomBox borderColor={`${themeColors.dark.accent}66`} style={{ marginBottom: bottomGap }}>
      <XStack items="center" gap={scale(12)}>
        <DoorOpen size={moderateScale(24)} color={themeColors.dark.accent} />
        <YStack flex={1} gap={verticalScale(2)}>
          <MyText
            fontSize={moderateScale(15)}
            weight="700"
            color={themeColors.dark.onSurface}
            numberOfLines={1}
          >
            {`Rejoin room ${room.roomCode}`}
          </MyText>
          <MyText
            fontSize={moderateScale(12)}
            weight="500"
            color={themeColors.dark.textMuted}
            numberOfLines={1}
          >
            {describe(isHost, room.hostName, timeLeft)}
          </MyText>
        </YStack>
      </XStack>
      <XStack gap={scale(10)}>
        <RoomButton
          label={isHost ? "End room" : "Not now"}
          busyLabel="Ending…"
          onPress={() => dismissPastRoom(room)}
          tone="plain"
          size="small"
          style={{ flex: 1 }}
        />
        <RoomButton
          label="Rejoin"
          busyLabel="Rejoining…"
          onPress={handleRejoin}
          size="small"
          style={{ flex: 1 }}
        />
      </XStack>
    </RoomBox>
  );
}
