import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { X } from "@tamagui/lucide-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import IntroSlide from "../slides/IntroSlide";
import MinutesSlide from "../slides/MinutesSlide";
import { RECAP_MOCK } from "../mock/recapMock";

const SLIDES: (() => ReactNode)[] = [
  () => (
    <IntroSlide firstName={RECAP_MOCK.firstName} year={RECAP_MOCK.year} />
  ),
  () => <MinutesSlide totalMinutes={RECAP_MOCK.totalMinutes} />,
];

/**
 * Temporary dev page for building recap slides with mock data.
 * Tap the right side for the next slide, the left side for the previous one.
 * Long-press to replay the current slide's animation.
 * The real story player (timers, hold to pause) replaces this once all slides exist.
 */
export default function RecapPreviewPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [replayKey, setReplayKey] = useState(0);

  const go = (delta: number) => {
    setIndex((i) => Math.min(SLIDES.length - 1, Math.max(0, i + delta)));
    setReplayKey((k) => k + 1);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <View key={`${index}-${replayKey}`} style={StyleSheet.absoluteFill}>
        {SLIDES[index]()}
      </View>

      {/* Tap zones: left third = back, rest = next. */}
      <View style={[StyleSheet.absoluteFill, styles.tapRow]}>
        <Pressable
          style={{ flex: 1 }}
          onPress={() => go(-1)}
          onLongPress={() => setReplayKey((k) => k + 1)}
          accessibilityLabel="Previous slide"
        />
        <Pressable
          style={{ flex: 2 }}
          onPress={() => go(1)}
          onLongPress={() => setReplayKey((k) => k + 1)}
          accessibilityLabel="Next slide"
        />
      </View>

      {/* Progress segments, like stories. */}
      <View style={[styles.progressRow, { top: insets.top + 8 }]}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.segment,
              { opacity: i <= index ? 1 : 0.25 },
            ]}
          />
        ))}
      </View>

      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="Close recap"
        hitSlop={12}
        style={[styles.close, { top: insets.top + 20 }]}
      >
        <X size={moderateScale(24)} color={themeColors.dark.onSurface} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: themeColors.dark.background,
  },
  tapRow: {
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
    backgroundColor: themeColors.dark.onSurface,
  },
  close: {
    position: "absolute",
    right: 16,
    padding: 6,
  },
});
