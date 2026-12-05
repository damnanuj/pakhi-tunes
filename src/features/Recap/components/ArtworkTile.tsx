import { Image, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";

const FALLBACK_COLORS = [themeColors.dark.accent, "#5a5a00", "#141414"] as const;

type ArtworkTileProps = {
  uri?: string | null;
  /** Used for the fallback letter. */
  title: string;
  size: number;
  round?: boolean;
  /** Corner radius for square tiles. Defaults to 12% of size. */
  radius?: number;
};

/**
 * Song artwork or artist avatar. Without an image it shows a yellow-to-dark
 * gradient with the first letter, so missing artwork still looks intentional.
 */
export default function ArtworkTile({
  uri,
  title,
  size,
  round = false,
  radius,
}: ArtworkTileProps) {
  const borderRadius = round ? size / 2 : (radius ?? size * 0.12);
  const letter = title.trim().charAt(0).toUpperCase() || "♪";

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius,
        overflow: "hidden",
        backgroundColor: themeColors.dark.surface,
      }}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
      ) : (
        <LinearGradient
          colors={FALLBACK_COLORS}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, styles.center]}
        >
          <MyText
            weight="900"
            fontSize={size * 0.42}
            color={themeColors.dark.onAccent}
            style={{ includeFontPadding: false, lineHeight: size * 0.5 }}
          >
            {letter}
          </MyText>
        </LinearGradient>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
