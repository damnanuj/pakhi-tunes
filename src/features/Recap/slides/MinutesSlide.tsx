import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { formatCount, getMinutesComparison } from "../utils/recapFormat";

const ACCENT = themeColors.dark.accent;
const BG = themeColors.dark.background;

const COUNT_DELAY_MS = 500;
const COUNT_DURATION_MS = 1800;
const BAR_COUNT = 18;

type MinutesSlideProps = {
  totalMinutes: number;
};

/** Counts 0 -> target with an ease-out, so it slows down near the end. */
function useCountUp(target: number, delayMs: number, durationMs: number) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf = 0;
    let start = 0;
    const timer = setTimeout(() => {
      const tick = (now: number) => {
        if (!start) start = now;
        const t = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        setValue(Math.round(target * eased));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, delayMs, durationMs]);

  return value;
}

/** One bar of the equalizer at the bottom, bouncing at its own pace. */
function EqBar({ index, maxHeight }: { index: number; maxHeight: number }) {
  const h = useSharedValue(0.15);

  useEffect(() => {
    // Deterministic per-bar rhythm so the bars never move in lockstep.
    const up = 380 + ((index * 137) % 420);
    const down = 340 + ((index * 89) % 380);
    const peak = 0.45 + ((index * 53) % 55) / 100;
    h.value = withDelay(
      COUNT_DELAY_MS + index * 40,
      withRepeat(
        withSequence(
          withTiming(peak, { duration: up, easing: Easing.out(Easing.quad) }),
          withTiming(0.12, { duration: down, easing: Easing.in(Easing.quad) })
        ),
        -1
      )
    );
  }, [h, index]);

  const style = useAnimatedStyle(() => ({
    height: Math.max(4, h.value * maxHeight),
  }));

  return <Animated.View style={[styles.bar, style]} />;
}

export default function MinutesSlide({ totalMinutes }: MinutesSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const numberFontSize = Math.min(short * 0.24, 150);
  const eqHeight = Math.min(height * 0.14, 120);

  const counted = useCountUp(totalMinutes, COUNT_DELAY_MS, COUNT_DURATION_MS);
  const comparison = useMemo(
    () => getMinutesComparison(totalMinutes),
    [totalMinutes]
  );

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        <Animated.View entering={FadeInDown.duration(500)}>
          <MyText
            weight="700"
            fontSize={moderateScale(14)}
            color={themeColors.dark.textMuted}
            textAlign="center"
            style={{ letterSpacing: moderateScale(2), textTransform: "uppercase" }}
          >
            This year you listened for
          </MyText>
        </Animated.View>

        <View style={styles.center}>
          <Animated.View entering={FadeIn.delay(COUNT_DELAY_MS - 200).duration(400)}>
            <MyText
              weight="900"
              color={ACCENT}
              fontSize={numberFontSize}
              textAlign="center"
              style={{
                lineHeight: numberFontSize * 1.1,
                letterSpacing: -numberFontSize * 0.03,
                includeFontPadding: false,
                fontVariant: ["tabular-nums"],
              }}
            >
              {formatCount(counted)}
            </MyText>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(COUNT_DELAY_MS + 200).duration(500)}>
            <MyText
              weight="800"
              fontSize={moderateScale(26)}
              color={themeColors.dark.onSurface}
              textAlign="center"
            >
              minutes
            </MyText>
          </Animated.View>

          <Animated.View
            entering={FadeInUp.delay(COUNT_DELAY_MS + COUNT_DURATION_MS - 200)
              .springify()
              .damping(14)}
            style={styles.chip}
          >
            <MyText
              weight="800"
              fontSize={moderateScale(14)}
              color={themeColors.dark.onAccent}
            >
              {comparison.chip}
            </MyText>
          </Animated.View>

          <Animated.View
            entering={FadeIn.delay(COUNT_DELAY_MS + COUNT_DURATION_MS + 200).duration(600)}
          >
            <MyText
              weight="600"
              fontSize={moderateScale(16)}
              color={themeColors.dark.onSurface}
              textAlign="center"
              style={{ marginTop: moderateScale(14), maxWidth: short * 0.85 }}
            >
              {comparison.line}
            </MyText>
          </Animated.View>
        </View>

        <View style={[styles.eqRow, { height: eqHeight }]}>
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <EqBar key={i} index={i} maxHeight={eqHeight} />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    overflow: "hidden",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 96,
    paddingBottom: 40,
  },
  center: {
    alignItems: "center",
  },
  chip: {
    marginTop: 18,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: ACCENT,
  },
  eqRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 6,
    alignSelf: "stretch",
  },
  bar: {
    width: 8,
    borderRadius: 4,
    backgroundColor: ACCENT,
    opacity: 0.85,
  },
});
