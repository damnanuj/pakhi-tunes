import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlassCard from "../components/GlassCard";
import SlideLabel from "../components/SlideLabel";
import SlideScaffold from "../components/SlideScaffold";
import { useLoop } from "../hooks/useLoop";
import { useSlideMetrics } from "../hooks/useSlideMetrics";
import type { Personality } from "../utils/recapPersonality";

const FLIP_DELAY_MS = 300;
const STATS_DELAY_MS = FLIP_DELAY_MS + 900;
const STAT_STAGGER_MS = 150;
const FLOAT_MS = 1600;
const FLOAT_EASING = Easing.inOut(Easing.sin);

type PersonalitySlideProps = {
  personality: Personality;
};

/** The emoji floats gently once the card has landed. */
function FloatingEmoji({ emoji, size }: { emoji: string; size: number }) {
  const t = useLoop(FLOAT_MS, {
    delayMs: FLIP_DELAY_MS + 700,
    easing: FLOAT_EASING,
    reverse: true,
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -6 * t.value }, { rotate: `${-4 + 8 * t.value}deg` }],
  }));

  return (
    <Animated.View style={style}>
      <MyText
        fontSize={size}
        textAlign="center"
        style={{ lineHeight: size * 1.2 }}
      >
        {emoji}
      </MyText>
    </Animated.View>
  );
}

export default function PersonalitySlide({ personality }: PersonalitySlideProps) {
  const { width, height, short } = useSlideMetrics();
  const contentWidth = Math.min(width - 40, 420);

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
    // Faint glows behind the cards so the frosted glass reads.
    <SlideScaffold
      glows={[
        { size: short * 0.75, top: height * 0.22, left: -short * 0.25, opacity: 0.09 },
        { size: short * 0.6, top: height * 0.55, left: width - short * 0.4, opacity: 0.07, delay: 1200 },
      ]}
      paddingHorizontal={20}
    >
      <SlideLabel>Your listener type</SlideLabel>

      <View style={[styles.stack, { width: contentWidth }]}>
        <Animated.View style={cardStyle}>
          <GlassCard style={styles.card}>
            <FloatingEmoji emoji={personality.emoji} size={moderateScale(60)} />
            <MyText
              color={themeColors.dark.accent}
              fontSize={moderateScale(32)}
              textAlign="center"
              style={{ fontFamily: "NeoNeon", marginTop: 8 }}
            >
              {personality.name}
            </MyText>
            <MyText
              weight="600"
              fontSize={moderateScale(15)}
              color={themeColors.dark.onSurface}
              textAlign="center"
              style={{ marginTop: 10, lineHeight: moderateScale(22), opacity: 0.85 }}
            >
              {personality.description}
            </MyText>
          </GlassCard>
        </Animated.View>

        {personality.stats.map((line, i) => (
          <Animated.View
            key={line}
            entering={FadeInRight.delay(STATS_DELAY_MS + i * STAT_STAGGER_MS)
              .springify()
              .damping(16)}
          >
            <GlassCard style={styles.statRow}>
              <View style={styles.statIndex}>
                <MyText
                  weight="900"
                  fontSize={moderateScale(12)}
                  color={themeColors.dark.onAccent}
                >
                  {i + 1}
                </MyText>
              </View>
              <MyText
                weight="700"
                fontSize={moderateScale(14)}
                color={themeColors.dark.onSurface}
                numberOfLines={1}
                style={{ flex: 1 }}
              >
                {line}
              </MyText>
            </GlassCard>
          </Animated.View>
        ))}
      </View>

      <Animated.View
        entering={FadeIn.delay(
          STATS_DELAY_MS + personality.stats.length * STAT_STAGGER_MS + 400
        ).duration(600)}
      >
        <MyText
          weight="700"
          fontSize={moderateScale(16)}
          color={themeColors.dark.onSurface}
          textAlign="center"
          style={{ opacity: 0.7 }}
        >
          We don't make the rules. Your ears do. 🎧
        </MyText>
      </Animated.View>
    </SlideScaffold>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 10,
  },
  card: {
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 24,
    marginBottom: 6,
    borderRadius: 28,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
  },
  statIndex: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: themeColors.dark.accent,
  },
});
