import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlassCard from "../../components/GlassCard";

export type LanguageShare = { name: string; share: number };

/** One language: name and share on top, a bar that grows to its share. */
function LanguageBar({ name, share, delay, isTop }: LanguageShare & { delay: number; isTop: boolean }) {
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.value = withDelay(
      delay,
      withTiming(share, { duration: 900, easing: Easing.out(Easing.cubic) })
    );
  }, [delay, fill, share]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.max(3, fill.value * 100)}%`,
  }));

  return (
    <View style={styles.barRow}>
      <View style={styles.barLabels}>
        <MyText weight="800" fontSize={moderateScale(14)} color={themeColors.dark.onSurface}>
          {name}
        </MyText>
        <MyText
          weight="800"
          fontSize={moderateScale(14)}
          color={isTop ? themeColors.dark.accent : themeColors.dark.onSurface}
          style={{ fontVariant: ["tabular-nums"], opacity: isTop ? 1 : 0.6 }}
        >
          {Math.round(share * 100)}%
        </MyText>
      </View>
      <View style={styles.barTrack}>
        <Animated.View
          style={[styles.barFill, isTop ? styles.barFillTop : styles.barFillRest, fillStyle]}
        />
      </View>
    </View>
  );
}

/** Frosted "Your languages" card on the Discovery slide; the top language is yellow. */
export default function LanguagesCard({
  bars,
  startDelayMs,
  staggerMs,
}: {
  bars: LanguageShare[];
  startDelayMs: number;
  staggerMs: number;
}) {
  return (
    <GlassCard style={styles.card}>
      <MyText
        weight="700"
        fontSize={moderateScale(11)}
        color={themeColors.dark.onSurface}
        style={{ opacity: 0.6, letterSpacing: moderateScale(1.5), textTransform: "uppercase" }}
      >
        Your languages
      </MyText>
      {bars.map((bar, i) => (
        <LanguageBar
          key={bar.name}
          name={bar.name}
          share={bar.share}
          delay={startDelayMs + i * staggerMs}
          isTop={i === 0}
        />
      ))}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    gap: 14,
  },
  barRow: {
    gap: 6,
  },
  barLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
  },
  barFillTop: {
    backgroundColor: themeColors.dark.accent,
  },
  barFillRest: {
    backgroundColor: themeColors.dark.onSurface,
    opacity: 0.5,
  },
});
