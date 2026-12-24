import { useContext, useEffect, useState } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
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
import { useAppRestartStore } from "../store/appRestartStore";
import { restartApp } from "../utils/restartApp";

/** Faster downloads skip straight to "ready", so the card never flickers. */
const SHOW_DOWNLOAD_AFTER_MS = 1000;
const BAR_HEIGHT = verticalScale(3);
const BAR_FILL_RATIO = 0.4;
const BAR_LOOP_MS = 1300;

/** "Later" lasts until the app restarts, even if the tabs remount. */
let dismissedThisSession = false;

/** Moving bar: the launch download doesn't report a percentage. */
function DownloadingBar() {
  const [trackWidth, setTrackWidth] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {
        duration: BAR_LOOP_MS,
        easing: Easing.inOut(Easing.ease),
        reduceMotion: ReduceMotion.Never,
      }),
      -1,
      false,
      undefined,
      ReduceMotion.Never
    );
  }, [progress]);

  const fillWidth = trackWidth * BAR_FILL_RATIO;
  const fillStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -fillWidth + progress.value * (trackWidth + fillWidth) },
    ],
  }));

  return (
    <View
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      style={{
        height: BAR_HEIGHT,
        borderRadius: BAR_HEIGHT / 2,
        backgroundColor: themeColors.dark.borderSecondary,
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={[
          {
            width: fillWidth,
            height: "100%",
            borderRadius: BAR_HEIGHT / 2,
            backgroundColor: themeColors.dark.accent,
          },
          fillStyle,
        ]}
      />
    </View>
  );
}

function CardTitle({ children }: { children: string }) {
  return (
    <MyText
      fontSize={moderateScale(15)}
      weight="700"
      color={themeColors.dark.onSurface}
    >
      {children}
    </MyText>
  );
}

function DownloadingContent() {
  return (
    <XStack items="center" gap={scale(12)}>
      <RefreshCw size={moderateScale(22)} color={themeColors.dark.accent} />
      <YStack flex={1} gap={verticalScale(8)}>
        <CardTitle>Downloading update…</CardTitle>
        <DownloadingBar />
      </YStack>
    </XStack>
  );
}

function ReadyContent({ onLater }: { onLater: () => void }) {
  const playback = useContext(PlayerContext);
  const hasTrack = usePlayerStore((s) => s.activeTrack !== null);
  const restarting = useAppRestartStore((s) => s.phase !== "idle");
  const hasFailed = useAppRestartStore((s) => s.hasFailed);

  const message =
    hasFailed
      ? "Couldn't restart. Close and reopen the app to update."
      : hasTrack
      ? "Restarting will stop your music."
      : "Restart to use it. It only takes a few seconds.";

  return (
    <YStack gap={verticalScale(12)}>
      <XStack items="center" gap={scale(12)}>
        <RefreshCw size={moderateScale(22)} color={themeColors.dark.accent} />
        <YStack flex={1} gap={verticalScale(2)}>
          <CardTitle>New update ready</CardTitle>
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
          onPress={() => void restartApp(playback?.stopPlaybackAndClear)}
        >
          <MyText color={themeColors.dark.onAccent} numberOfLines={1}>
            {restarting ? "Restarting…" : "Restart"}
          </MyText>
        </Button>
      </XStack>
    </YStack>
  );
}

/** True once a download has been running long enough to be worth showing. */
function useSlowDownload(isDownloading: boolean) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!isDownloading) return;
    const timer = setTimeout(() => setSlow(true), SHOW_DOWNLOAD_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [isDownloading]);

  return isDownloading && slow;
}

/**
 * One card for over-the-air updates: a slim "downloading" state, which grows
 * into a restart prompt once the update is ready. If ignored, or if the
 * download fails, the next launch takes care of it. Mounted with the tab bar,
 * so it only shows on the main tabs. Hidden while a new APK is due
 * (UpdateDialog covers that) and during Listen Together, where a restart would
 * end the session.
 */
export default function OtaUpdateCard() {
  const { isDownloading, isUpdatePending } = Updates.useUpdates();
  // → a failed restart clears "pending", but the card still has to say so
  const hasFailed = useAppRestartStore((s) => s.hasFailed);
  const isReady = isUpdatePending || hasFailed;
  const showDownloading = useSlowDownload(isDownloading);
  const { data: appConfig } = useAppConfig();
  const inSession = useNearbySessionStore((s) => s.role !== null);
  const bottomOffset = useToastBottomOffset();
  const [dismissed, setDismissed] = useState(dismissedThisSession);

  const apkDue = Boolean(appConfig?.forceUpdate || appConfig?.updateAvailable);
  if (!(isReady || showDownloading)) return null;
  if (dismissed || apkDue || inSession) return null;

  return (
    <Animated.View
      entering={SlideInDown.duration(350)}
      exiting={SlideOutDown.duration(250)}
      layout={LinearTransition.duration(250)}
      pointerEvents={isReady ? "auto" : "none"}
      style={{
        position: "absolute",
        left: scale(16),
        right: scale(16),
        bottom: bottomOffset,
        // Slides up from behind the mini player and tab bar.
        zIndex: MINI_PLAYER_Z_INDEX - 1,
        padding: scale(14),
        borderRadius: moderateScale(16),
        borderWidth: 1,
        borderColor: themeColors.dark.borderSecondary,
        backgroundColor: themeColors.dark.surface,
        overflow: "hidden",
      }}
    >
      {isReady ? (
        <Animated.View key="ready" entering={FadeIn.duration(250)}>
          <ReadyContent
            onLater={() => {
              dismissedThisSession = true;
              setDismissed(true);
            }}
          />
        </Animated.View>
      ) : (
        <DownloadingContent />
      )}
    </Animated.View>
  );
}
