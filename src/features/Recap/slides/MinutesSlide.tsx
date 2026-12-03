import { useEffect, useMemo, type ReactNode } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { CalendarDays, Clock3, Headphones } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { formatCount, getMinutesBreakdown, getMinutesLine } from "../utils/recapFormat";
import { useCountUp } from "../components/useCountUp";
import GlassCard from "../components/GlassCard";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";

const ACCENT = themeColors.dark.accent;

const COUNT_DELAY_MS = 500;
const COUNT_DURATION_MS = 1800;
const CARDS_DELAY_MS = COUNT_DELAY_MS + COUNT_DURATION_MS - 400;
const CARD_STAGGER_MS = 140;
const BAR_COUNT = 18;

type MinutesSlideProps = {
  year: number;
  totalMinutes: number;
};

/** One bar of the equalizer at the bottom, bouncing at its own pace. */
function EqBar({ index, maxHeight }: { index: number; maxHeight: number }) {
  const h = useSharedValue(0.15);

  useEffect(() => {
    // Deterministic per-bar rhythm so the bars never move in lockstep.
    const up = 380 + ((index * 137) % 420);
    const down = 340 + ((index * 89) % 380);
    const peak = 0.45 + ((index * 53) % 55) / 100;
    h.value = withDelay(
      COUNT_DELAY_MS + index * 40,
      withRepeat(
        withSequence(
          withTiming(peak, { duration: up, easing: Easing.out(Easing.quad) }),
          withTiming(0.12, { duration: down, easing: Easing.in(Easing.quad) })
        ),
        -1
      )
    );
  }, [h, index]);

  const style = useAnimatedStyle(() => ({
    height: Math.max(4, h.value * maxHeight),
  }));

  return <Animated.View style={[styles.bar, style]} />;
}

function StatCard({
  icon,
  value,
  label,
  delay,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  delay: number;
}) {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify().damping(15)}
      style={{ flex: 1 }}
    >
      <GlassCard style={styles.statCard}>
        {icon}
        <MyText
          weight="900"
          fontSize={moderateScale(24)}
          color={themeColors.dark.onSurface}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ marginTop: 10, fontVariant: ["tabular-nums"] }}
        >
          {value}
        </MyText>
        <MyText
          weight="600"
          fontSize={moderateScale(11)}
          color={themeColors.dark.onSurface}
          numberOfLines={2}
          style={{ opacity: 0.65 }}
        >
          {label}
        </MyText>
      </GlassCard>
    </Animated.View>
  );
}

export default function MinutesSlide({ year, totalMinutes }: MinutesSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const numberFontSize = Math.min(short * 0.24, 150);
  const eqHeight = Math.min(height * 0.1, 90);
  const cardsWidth = Math.min(width - 40, 460);
  const iconSize = moderateScale(18);

  const counted = useCountUp(totalMinutes, COUNT_DELAY_MS, COUNT_DURATION_MS);
  const breakdown = useMemo(
    () => getMinutesBreakdown(totalMinutes, year),
    [totalMinutes, year]
  );
  const line = useMemo(() => getMinutesLine(totalMinutes), [totalMinutes]);

  return (
    <View style={styles.root}>
      {/* Faint glows behind the cards only, so the frosted glass reads. */}
      <GlowOrb
        size={short * 0.7}
        top={height * 0.42}
        left={-short * 0.25}
        opacity={0.09}
      />
      <GlowOrb
        size={short * 0.6}
        top={height * 0.5}
        left={width - short * 0.4}
        opacity={0.07}
        delay={1200}
      />

      <View style={styles.content}>
        <SlideLabel>This year you listened for</SlideLabel>

        <View style={styles.center}>
          <Animated.View entering={FadeIn.delay(COUNT_DELAY_MS - 200).duration(400)}>
            <MyText
              weight="900"
              color={ACCENT}
              fontSize={numberFontSize}
              textAlign="center"
              style={{
                lineHeight: numberFontSize * 1.1,
                letterSpacing: -numberFontSize * 0.03,
                includeFontPadding: false,
                fontVariant: ["tabular-nums"],
              }}
            >
              {formatCount(counted)}
            </MyText>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(COUNT_DELAY_MS + 200).duration(500)}>
            <MyText
              weight="800"
              fontSize={moderateScale(26)}
              color={themeColors.dark.onSurface}
              textAlign="center"
            >
              minutes
            </MyText>
          </Animated.View>

          <View style={[styles.cards, { width: cardsWidth }]}>
            <StatCard
              icon={<Clock3 size={iconSize} color={ACCENT} />}
              value={breakdown.hours}
              label="hours"
              delay={CARDS_DELAY_MS}
            />
            <StatCard
              icon={<CalendarDays size={iconSize} color={ACCENT} />}
              value={breakdown.days}
              label="days non-stop"
              delay={CARDS_DELAY_MS + CARD_STAGGER_MS}
            />
            <StatCard
              icon={<Headphones size={iconSize} color={ACCENT} />}
              value={breakdown.perDay}
              label="min a day"
              delay={CARDS_DELAY_MS + CARD_STAGGER_MS * 2}
            />
          </View>

          <Animated.View
            entering={FadeIn.delay(CARDS_DELAY_MS + CARD_STAGGER_MS * 3 + 300).duration(600)}
          >
            <MyText
              weight="700"
              fontSize={moderateScale(17)}
              color={themeColors.dark.onSurface}
              textAlign="center"
              style={{ marginTop: 22, maxWidth: short * 0.85 }}
            >
              {line}
            </MyText>
          </Animated.View>
        </View>

        <View style={[styles.eqRow, { height: eqHeight }]}>
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <EqBar key={i} index={i} maxHeight={eqHeight} />
          ))}
        </View>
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
    paddingHorizontal: 20,
    paddingTop: 96,
    paddingBottom: 40,
  },
  center: {
    alignItems: "center",
  },
  cards: {
    flexDirection: "row",
    gap: 10,
    marginTop: 24,
  },
  statCard: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    borderRadius: 20,
  },
  eqRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 6,
    alignSelf: "stretch",
  },
  bar: {
    width: 8,
    borderRadius: 4,
    backgroundColor: ACCENT,
    opacity: 0.85,
  },
});
