import { Pressable, StyleSheet } from "react-native";
import { X } from "@tamagui/lucide-icons";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";

/** The ✕ in the top-right corner of the recap. */
export default function RecapCloseButton({ top, onPress }: { top: number; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Close recap"
      hitSlop={12}
      style={[styles.close, { top }]}
    >
      <X size={moderateScale(24)} color={themeColors.dark.onSurface} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: {
    position: "absolute",
    right: 16,
    padding: 6,
  },
});
