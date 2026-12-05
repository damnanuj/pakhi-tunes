import { Pressable, StyleSheet } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { Repeat } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { FINALE_ACTIONS_HEIGHT } from "../constants";

/** Buttons pinned to the bottom of the last slide, above the tap zones. */
export default function FinaleActions({ onReplay }: { onReplay: () => void }) {
  return (
    <Animated.View
      entering={FadeInUp.delay(1200).duration(500)}
      style={[styles.actions, { height: FINALE_ACTIONS_HEIGHT }]}
    >
      <Pressable
        onPress={onReplay}
        accessibilityRole="button"
        accessibilityLabel="Replay your recap"
        style={({ pressed }) => [styles.button, styles.buttonGhost, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Repeat size={moderateScale(18)} color={themeColors.dark.onSurface} />
        <MyText weight="800" fontSize={moderateScale(15)} color={themeColors.dark.onSurface}>
          Replay
        </MyText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  actions: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 999,
    minWidth: 130,
  },
  buttonGhost: {
    borderWidth: 1.5,
    borderColor: themeColors.dark.borderSecondary,
  },
});
