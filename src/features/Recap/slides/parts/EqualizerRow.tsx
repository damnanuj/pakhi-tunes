import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import themeColors from "src/utils/theme/colors";

const BAR_COUNT = 18;
const BAR_STAGGER_MS = 40;

/** One bar, bouncing at its own deterministic pace so bars never move in lockstep. */
function EqBar({ index, maxHeight, startDelayMs }: { index: number; maxHeight: number; startDelayMs: number }) {
  const h = useSharedValue(0.15);

  useEffect(() => {
    const up = 380 + ((index * 137) % 420);
    const down = 340 + ((index * 89) % 380);
    const peak = 0.45 + ((index * 53) % 55) / 100;
    h.value = withDelay(
      startDelayMs + index * BAR_STAGGER_MS,
      withRepeat(
        withSequence(
          withTiming(peak, { duration: up, easing: Easing.out(Easing.quad) }),
          withTiming(0.12, { duration: down, easing: Easing.in(Easing.quad) })
        ),
        -1
      )
    );
  }, [h, index, startDelayMs]);

  const style = useAnimatedStyle(() => ({
    height: Math.max(4, h.value * maxHeight),
  }));

  return <Animated.View style={[styles.bar, style]} />;
}

/** Row of yellow equalizer bars along the bottom of the Minutes slide. */
export default function EqualizerRow({ height, startDelayMs }: { height: number; startDelayMs: number }) {
  return (
    <View style={[styles.row, { height }]}>
      {Array.from({ length: BAR_COUNT }, (_, i) => (
        <EqBar key={i} index={i} maxHeight={height} startDelayMs={startDelayMs} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 6,
    alignSelf: "stretch",
  },
  bar: {
    width: 8,
    borderRadius: 4,
    backgroundColor: themeColors.dark.accent,
    opacity: 0.85,
  },
});
