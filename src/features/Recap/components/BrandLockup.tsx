import { Image, StyleSheet, View } from "react-native";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { PAKHI_BIRD_ICON } from "../constants/assets";

/** "🐦 Pakhi Tunes" in the NeoNeon brand font. */
export default function BrandLockup({
  iconSize,
  fontSize,
  color = themeColors.dark.accent,
}: {
  /** Omit to show the wordmark without the bird. */
  iconSize?: number;
  fontSize: number;
  color?: typeof themeColors.dark.accent | typeof themeColors.dark.onAccent;
}) {
  const wordmark = (
    <MyText color={color} fontSize={moderateScale(fontSize)} style={styles.wordmark}>
      Pakhi Tunes
    </MyText>
  );
  if (!iconSize) return wordmark;

  return (
    <View style={styles.row}>
      <Image
        source={PAKHI_BIRD_ICON}
        style={{ width: moderateScale(iconSize), height: moderateScale(iconSize) }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      {wordmark}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  wordmark: { fontFamily: "NeoNeon" },
});
