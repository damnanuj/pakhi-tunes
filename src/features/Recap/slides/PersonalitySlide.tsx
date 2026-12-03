import { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import type { Personality } from "../utils/recapPersonality";

const FLIP_DELAY_MS = 300;

type PersonalitySlideProps = {
  personality: Personality;
};

export default function PersonalitySlide({ personality }: PersonalitySlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const cardWidth = Math.min(short * 0.84, 380);

  // The card turns in from edge-on (90°) to face the viewer, then settles.
  const turn = useSharedValue(90);
  const lift = useSharedValue(0.85);

  useEffect(() => {
    turn.value = withDelay(
      FLIP_DELAY_MS,
      withTiming(0, { duration: 700, easing: Easing.out(Easing.back(1.4)) })
    );
    lift.value = withDelay(FLIP_DELAY_MS, withSpring(1, { damping: 12 }));
  }, [lift, turn]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: turn.value > 85 ? 0 : 1,
    transform: [
      { perspective: 900 },
      { rotateY: `${turn.value}deg` },
      { scale: lift.value },
    ],
  }));

  return (
    <View style={styles.root}>
      <GlowOrb
        size={short}
        top={height * 0.2}
        left={(width - short) / 2}
        opacity={0.09}
      />

      <View style={styles.content}>
        <SlideLabel>Your listener type</SlideLabel>

        <Animated.View style={[styles.card, { width: cardWidth }, cardStyle]}>
          <MyText
            fontSize={moderateScale(64)}
            textAlign="center"
            style={{ lineHeight: moderateScale(78) }}
          >
            {personality.emoji}
          </MyText>
          <MyText
            color={themeColors.dark.accent}
            fontSize={moderateScale(34)}
            textAlign="center"
            style={{ fontFamily: "NeoNeon", marginTop: 6 }}
          >
            {personality.name}
          </MyText>
          <MyText
            weight="600"
            fontSize={moderateScale(15)}
            color={themeColors.dark.onSurface}
            textAlign="center"
            style={{ marginTop: 12, lineHeight: moderateScale(22) }}
          >
            {personality.description}
          </MyText>

          <View style={styles.divider} />

          {personality.stats.map((line, i) => (
            <Animated.View
              key={line}
              entering={FadeInDown.delay(FLIP_DELAY_MS + 800 + i * 150).duration(400)}
              style={styles.statRow}
            >
              <View style={styles.dot} />
              <MyText
                weight="700"
                fontSize={moderateScale(14)}
                color={themeColors.dark.onSurface}
                numberOfLines={1}
                style={{ flex: 1 }}
              >
                {line}
              </MyText>
            </Animated.View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeIn.delay(FLIP_DELAY_MS + 1500).duration(600)}>
          <MyText
            weight="700"
            fontSize={moderateScale(16)}
            color={themeColors.dark.textMuted}
            textAlign="center"
          >
            We don't make the rules. Your ears do. 🎧
          </MyText>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: themeColors.dark.background,
    overflow: "hidden",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 96,
    paddingBottom: 64,
  },
  card: {
    alignItems: "stretch",
    paddingHorizontal: 22,
    paddingVertical: 26,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: themeColors.dark.accent,
    backgroundColor: themeColors.dark.surface,
  },
  divider: {
    height: 1,
    backgroundColor: themeColors.dark.borderSecondary,
    marginVertical: 18,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: themeColors.dark.accent,
  },
});
