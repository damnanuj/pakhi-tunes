import { useContext, useState } from "react";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import * as Updates from "expo-updates";
import { RefreshCw } from "@tamagui/lucide-icons";
import { Button, XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import { MINI_PLAYER_Z_INDEX } from "src/constants/tabBar";
import { useNearbySessionStore } from "src/features/NearbySession/store/nearbySessionStore";
import { PlayerContext } from "src/features/Player/context/PlayerContext";
import { usePlayerStore } from "src/features/Player/store/playerStore";
import { useToastBottomOffset } from "src/hooks/useToastBottomOffset";
import {
  moderateScale,
  scale,
  verticalScale,
} from "src/utils/functions/dimensions";
import themeColors from "src/utils/theme/colors";
import { useAppConfig } from "../hooks/useAppConfig";

/** "Later" lasts until the app restarts, even if the tabs remount. */
let dismissedThisSession = false;

function UpdateReadyContent({ onLater }: { onLater: () => void }) {
  const playback = useContext(PlayerContext);
  const hasTrack = usePlayerStore((s) => s.activeTrack !== null);
  const bottomOffset = useToastBottomOffset();
  const [status, setStatus] = useState<"idle" | "restarting" | "failed">("idle");
  const restarting = status === "restarting";

  const handleRestart = async () => {
    setStatus("restarting");
    try {
      // The native player can outlive the reload, so stop it first.
      await playback?.stopPlaybackAndClear();
      await Updates.reloadAsync();
    } catch {
      setStatus("failed");
    }
  };

  const message =
    status === "failed"
      ? "Couldn't restart. Close and reopen the app to update."
      : hasTrack
      ? "Restarting will stop your music."
      : "Restart to use it. It only takes a few seconds.";

  return (
    <Animated.View
      entering={SlideInDown.duration(350)}
      exiting={SlideOutDown.duration(250)}
      style={{
        position: "absolute",
        left: scale(16),
        right: scale(16),
        bottom: bottomOffset,
        // Slides up from behind the mini player and tab bar.
        zIndex: MINI_PLAYER_Z_INDEX - 1,
      }}
    >
      <YStack
        gap={verticalScale(12)}
        p={scale(14)}
        rounded={moderateScale(16)}
        bg={themeColors.dark.surface}
        borderWidth={1}
        borderColor={themeColors.dark.borderSecondary}
      >
        <XStack items="center" gap={scale(12)}>
          <RefreshCw size={moderateScale(22)} color={themeColors.dark.accent} />
          <YStack flex={1} gap={verticalScale(2)}>
            <MyText
              fontSize={moderateScale(15)}
              weight="700"
              color={themeColors.dark.onSurface}
            >
              New update ready
            </MyText>
            <MyText
              fontSize={moderateScale(12)}
              weight="400"
              color={themeColors.dark.textMuted}
            >
              {message}
            </MyText>
          </YStack>
        </XStack>
        <XStack gap={scale(10)}>
          <Button
            flex={1}
            size="$3"
            bg={themeColors.dark.surfaceSecondary}
            disabled={restarting}
            onPress={onLater}
          >
            <MyText color={themeColors.dark.onSurface} numberOfLines={1}>
              Later
            </MyText>
          </Button>
          <Button
            flex={1}
            size="$3"
            bg={themeColors.dark.accent}
            disabled={restarting}
            onPress={() => void handleRestart()}
          >
            <MyText color={themeColors.dark.onAccent} numberOfLines={1}>
              {restarting ? "Restarting…" : "Restart"}
            </MyText>
          </Button>
        </XStack>
      </YStack>
    </Animated.View>
  );
}

/**
 * Offers a restart once an over-the-air update has downloaded. If ignored, the
 * update still applies on the next launch. Mounted with the tab bar, so it only
 * shows on the main tabs. Waits while a new APK is due (UpdateDialog covers
 * that) and during Listen Together, where a restart would end the session.
 */
export default function UpdateReadyCard() {
  const { isUpdatePending } = Updates.useUpdates();
  const { data: appConfig } = useAppConfig();
  const inSession = useNearbySessionStore((s) => s.role !== null);
  const [dismissed, setDismissed] = useState(dismissedThisSession);


  const apkDue = Boolean(appConfig?.forceUpdate || appConfig?.updateAvailable);
  if (!isUpdatePending || dismissed || apkDue || inSession) return null;

  return (
    <UpdateReadyContent
      onLater={() => {
        dismissedThisSession = true;
        setDismissed(true);
      }}
    />
  );
}
