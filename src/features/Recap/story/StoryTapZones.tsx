import { Pressable, StyleSheet, View } from "react-native";

const HOLD_TO_PAUSE_MS = 250;
const ignoreLongPress = () => {};

/**
 * Invisible tap areas over the slide: left third goes back, the rest goes
 * forward, and holding anywhere pauses. A hold counts as a long press, so it
 * never triggers the tap action. Stops `bottomInset` above the bottom so a
 * slide's own buttons stay tappable.
 */
export default function StoryTapZones({
  bottomInset,
  isLastSlide,
  onBack,
  onNext,
  onPause,
  onResume,
}: {
  bottomInset: number;
  isLastSlide: boolean;
  onBack: () => void;
  /** On the last slide this closes the recap. */
  onNext: () => void;
  onPause: () => void;
  onResume: () => void;
}) {
  return (
    <View style={[styles.row, { bottom: bottomInset }]}>
      <Pressable
        style={styles.back}
        onPress={onBack}
        onPressIn={onPause}
        onPressOut={onResume}
        onLongPress={ignoreLongPress}
        delayLongPress={HOLD_TO_PAUSE_MS}
        accessibilityLabel="Previous slide"
      />
      <Pressable
        style={styles.next}
        onPress={onNext}
        onPressIn={onPause}
        onPressOut={onResume}
        onLongPress={ignoreLongPress}
        delayLongPress={HOLD_TO_PAUSE_MS}
        accessibilityLabel={isLastSlide ? "Close recap" : "Next slide"}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
  },
  back: { flex: 1 },
  next: { flex: 2 },
});
