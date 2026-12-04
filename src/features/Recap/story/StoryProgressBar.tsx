import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import themeColors from "src/utils/theme/colors";

type SegmentState = "done" | "current" | "upcoming";

/** One story segment: full when passed, filling while current, empty ahead. */
function ProgressSegment({
  state,
  progress,
}: {
  state: SegmentState;
  progress: SharedValue<number>;
}) {
  const fillStyle = useAnimatedStyle(() => ({
    width: `${state === "done" ? 100 : state === "current" ? progress.value * 100 : 0}%`,
  }));

  return (
    <View style={styles.segment}>
      <Animated.View style={[styles.segmentFill, fillStyle]} />
    </View>
  );
}

/** The row of story segments along the top of the recap. */
export default function StoryProgressBar({
  keys,
  index,
  progress,
  top,
}: {
  /** One stable key per slide. */
  keys: string[];
  index: number;
  progress: SharedValue<number>;
  top: number;
}) {
  return (
    <View style={[styles.row, { top }]}>
      {keys.map((key, i) => (
        <ProgressSegment
          key={key}
          state={i < index ? "done" : i === index ? "current" : "upcoming"}
          progress={progress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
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
});
