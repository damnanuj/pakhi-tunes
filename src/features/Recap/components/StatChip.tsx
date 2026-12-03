import { StyleSheet, View } from "react-native";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";

/** Yellow pill for a short stat, e.g. "1,240 minutes". */
export default function StatChip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <MyText
        weight="800"
        fontSize={moderateScale(14)}
        color={themeColors.dark.onAccent}
      >
        {label}
      </MyText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: themeColors.dark.accent,
  },
});
