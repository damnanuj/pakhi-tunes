import { XStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { useCountdown } from "../hooks/useCountdown";
import { useNearbySessionStore } from "../store/nearbySessionStore";

/** Tells people in a room that someone lost the connection, and how long the room waits. */
export default function RoomStatusBanner() {
  const role = useNearbySessionStore((s) => s.role);
  const isConnected = useNearbySessionStore((s) => s.isConnected);
  const isHostConnected = useNearbySessionStore((s) => s.isHostConnected);
  const timeLeft = useCountdown(useNearbySessionStore((s) => s.closesAt));

  if (!role || (isConnected && isHostConnected)) return null;

  let message = `Host disconnected, waiting ${timeLeft ?? "for them"}`;
  if (!isConnected) {
    message =
      role === "host"
        ? "You're offline. Your room waits 3 minutes for you"
        : "You're offline. Reconnecting to the room…";
  }

  return (
    <XStack
      items="center"
      justify="center"
      px={scale(12)}
      py={verticalScale(8)}
      rounded={moderateScale(10)}
      bg={themeColors.dark.surfaceSecondary}
      borderWidth={1}
      borderColor={themeColors.dark.borderSecondary}
      style={{ alignSelf: "stretch" }}
    >
      <MyText
        fontSize={moderateScale(12)}
        weight="600"
        color={themeColors.dark.accent}
        textAlign="center"
      >
        {message}
      </MyText>
    </XStack>
  );
}
