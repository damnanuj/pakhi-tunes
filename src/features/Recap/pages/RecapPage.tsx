import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { X } from "@tamagui/lucide-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import MyText from "src/components/MyText";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import { useNetwork } from "src/contexts/NetworkContext";
import { useAuth } from "src/features/auth/hooks/useAuth";
import { useConnectionErrorProps } from "src/hooks/useConnectionErrorProps";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { FINALE_ACTIONS_HEIGHT } from "../slides/FinaleSlide";
import { useMarkRecapViewed, useRecap } from "../queries/recapQuery";
import { useRecapAvailability } from "../hooks/useRecapAvailability";
import { trackRecapEvent } from "../services/recapAnalytics";
import { buildRecapSlides, type SlideActions } from "../utils/buildRecapSlides";

const SLIDE_DURATION_MS = 5000;

/** One story segment: full when passed, filling while current, empty ahead. */
function ProgressSegment({
  state,
  progress,
}: {
  state: "done" | "current" | "upcoming";
  progress: SharedValue<number>;
}) {
  const fillStyle = useAnimatedStyle(() => ({
    width: `${
      state === "done" ? 100 : state === "current" ? progress.value * 100 : 0
    }%`,
  }));

  return (
    <View style={styles.segment}>
      <Animated.View style={[styles.segmentFill, fillStyle]} />
    </View>
  );
}

/**
 * Full-screen recap. Each slide plays for 5 seconds, then moves on.
 * Tap right for next, left for back; hold anywhere to pause.
 */
export default function RecapPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isAuthenticated, isHydrated } = useAuth();
  const { isOffline } = useNetwork();
  const { available, year, userId } = useRecapAvailability();
  const { data, isPending, isError, refetch, isFetching } = useRecap(
    available ? year : null,
    userId
  );
  const { mutate: markViewed } = useMarkRecapViewed(year, userId);
  const errorProps = useConnectionErrorProps({ isOffline, refetch, isFetching });

  const [index, setIndex] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const slides = useMemo(() => (data ? buildRecapSlides(data) : []), [data]);

  // Opening the recap counts as viewed, which stops the launch popup.
  const markedRef = useRef(false);
  useEffect(() => {
    if (data && !markedRef.current) {
      markedRef.current = true;
      markViewed();
      trackRecapEvent(year, "recap_loaded");
    }
  }, [data, markViewed, year]);
  const slide = slides[index];

  // Furthest slide reached, sent once when the recap closes (not per slide).
  const maxSlideRef = useRef(0);
  const progressInfoRef = useRef({ year, total: 0 });
  progressInfoRef.current = { year, total: slides.length };
  useEffect(() => {
    maxSlideRef.current = Math.max(maxSlideRef.current, index);
  }, [index]);
  useEffect(
    () => () => {
      const { year: y, total } = progressInfoRef.current;
      if (markedRef.current && total > 0) {
        trackRecapEvent(y, "progress", {
          slide: Math.min(maxSlideRef.current + 1, total),
          total,
        });
      }
    },
    []
  );

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + delta)));
      setReplayKey((k) => k + 1);
    },
    [slides.length]
  );

  // Story timer: fills the current segment over 5s, then moves on.
  // The last slide just fills and stays, so the Replay button is reachable.
  const progress = useSharedValue(0);
  const slideCount = slides.length;
  const isLastSlide = index === slideCount - 1;

  const goNext = useCallback(() => go(1), [go]);

  const runTimer = useCallback(
    (from: number) => {
      progress.value = withTiming(
        1,
        {
          duration: (1 - from) * SLIDE_DURATION_MS,
          easing: Easing.linear,
        },
        (finished) => {
          if (finished && !isLastSlide) runOnJS(goNext)();
        }
      );
    },
    [goNext, isLastSlide, progress]
  );

  useEffect(() => {
    if (!slideCount) return;
    progress.value = 0;
    runTimer(0);
    return () => cancelAnimation(progress);
  }, [index, replayKey, slideCount, runTimer, progress]);

  const pause = useCallback(() => cancelAnimation(progress), [progress]);
  const resume = useCallback(() => {
    if (progress.value < 1) runTimer(progress.value);
  }, [progress, runTimer]);

  const actions: SlideActions = useMemo(
    () => ({
      onReplay: () => {
        trackRecapEvent(year, "replay_clicked");
        setIndex(0);
        setReplayKey((k) => k + 1);
      },
    }),
    [year]
  );

  const closeButton = (
    <Pressable
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Close recap"
      hitSlop={12}
      style={[styles.close, { top: insets.top + 20 }]}
    >
      <X size={moderateScale(24)} color={themeColors.dark.onSurface} />
    </Pressable>
  );

  let body: ReactNode;
  if (!isHydrated || (available && isPending && !isError)) {
    body = (
      <View style={styles.centered}>
        <ActivityIndicator color={themeColors.dark.accent} size="large" />
        <MyText
          weight="700"
          fontSize={moderateScale(15)}
          color={themeColors.dark.textMuted}
          textAlign="center"
        >
          Rewinding your year… 🎧
        </MyText>
      </View>
    );
  } else if (!isAuthenticated) {
    body = (
      <View style={styles.centered}>
        <MyText
          weight="900"
          fontSize={moderateScale(26)}
          color={themeColors.dark.onSurface}
          textAlign="center"
        >
          Your {year ?? "year-end"} recap is waiting 👀
        </MyText>
        <MyText
          weight="600"
          fontSize={moderateScale(15)}
          color={themeColors.dark.textMuted}
          textAlign="center"
        >
          Sign in to see what your ears have been up to.
        </MyText>
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/auth",
              params: { mode: "signin", redirect: "/recap" },
            })
          }
          accessibilityRole="button"
          style={({ pressed }) => [styles.signIn, { opacity: pressed ? 0.85 : 1 }]}
        >
          <MyText
            weight="800"
            fontSize={moderateScale(15)}
            color={themeColors.dark.onAccent}
          >
            Sign in
          </MyText>
        </Pressable>
      </View>
    );
  } else if (!available) {
    body = (
      <View style={styles.centered}>
        <MyText
          weight="900"
          fontSize={moderateScale(24)}
          color={themeColors.dark.onSurface}
          textAlign="center"
        >
          Recap isn't open right now 🎧
        </MyText>
        <MyText
          weight="600"
          fontSize={moderateScale(15)}
          color={themeColors.dark.textMuted}
          textAlign="center"
        >
          Keep listening. Your next one is already brewing.
        </MyText>
      </View>
    );
  } else if (isError || !slide) {
    body = (
      <ConnectionErrorState
        {...errorProps}
        title={isOffline ? undefined : "Couldn't load your recap"}
        showDownloadsCta={false}
      />
    );
  } else {
    body = (
      <>
        <View key={`${slide.key}-${replayKey}`} style={StyleSheet.absoluteFill}>
          {slide.render(actions)}
        </View>

        {/* Left third goes back, the rest goes forward. Stops above a
            slide's own buttons so they stay tappable. */}
        <View
          style={[
            styles.tapRow,
            { bottom: slide.hasActions ? FINALE_ACTIONS_HEIGHT : 0 },
          ]}
        >
          {/* A hold counts as a long press, which skips the tap action. */}
          <Pressable
            style={{ flex: 1 }}
            onPress={() => go(-1)}
            onPressIn={pause}
            onPressOut={resume}
            onLongPress={() => {}}
            delayLongPress={250}
            accessibilityLabel="Previous slide"
          />
          <Pressable
            style={{ flex: 2 }}
            onPress={() => (isLastSlide ? router.back() : go(1))}
            onPressIn={pause}
            onPressOut={resume}
            onLongPress={() => {}}
            delayLongPress={250}
            accessibilityLabel={isLastSlide ? "Close recap" : "Next slide"}
          />
        </View>

        <View style={[styles.progressRow, { top: insets.top + 8 }]}>
          {slides.map((s, i) => (
            <ProgressSegment
              key={s.key}
              state={i < index ? "done" : i === index ? "current" : "upcoming"}
              progress={progress}
            />
          ))}
        </View>
      </>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {body}
      {closeButton}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: themeColors.dark.background,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 32,
  },
  signIn: {
    marginTop: 8,
    paddingHorizontal: 32,
    paddingVertical: 13,
    borderRadius: 999,
    backgroundColor: themeColors.dark.accent,
  },
  tapRow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
  },
  progressRow: {
    position: "absolute",
    left: 12,
    right: 12,
    flexDirection: "row",
    gap: 4,
  },
  segment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  segmentFill: {
    height: "100%",
    backgroundColor: themeColors.dark.onSurface,
  },
  close: {
    position: "absolute",
    right: 16,
    padding: 6,
  },
});
