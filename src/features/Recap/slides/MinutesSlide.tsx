import { useMemo, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { CalendarDays, Clock3, Headphones } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import FrostedStat from "../components/FrostedStat";
import SlideLabel from "../components/SlideLabel";
import SlideScaffold, { glowPair } from "../components/SlideScaffold";
import { useCountUp } from "../hooks/useCountUp";
import { useSlideMetrics } from "../hooks/useSlideMetrics";
import { getMinutesLine } from "../utils/recapCopy";
import { formatCount, getMinutesBreakdown } from "../utils/recapFormat";
import EqualizerRow from "./parts/EqualizerRow";

const ACCENT = themeColors.dark.accent;

const COUNT_DELAY_MS = 500;
const COUNT_DURATION_MS = 1800;
const CARDS_DELAY_MS = COUNT_DELAY_MS + COUNT_DURATION_MS - 400;
const CARD_STAGGER_MS = 140;

type MinutesSlideProps = {
  year: number;
  totalMinutes: number;
};

/** One stat card springing in after the count finishes. */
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
      style={styles.statCard}
    >
      <FrostedStat icon={icon} value={value} label={label} />
    </Animated.View>
  );
}

export default function MinutesSlide({ year, totalMinutes }: MinutesSlideProps) {
  const metrics = useSlideMetrics();
  const { width, height, short } = metrics;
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
    // Faint glows behind the cards only, so the frosted glass reads.
    <SlideScaffold glows={glowPair(metrics, [0.42, 0.5])} paddingHorizontal={20} paddingBottom={40}>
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

      <EqualizerRow height={eqHeight} startDelayMs={COUNT_DELAY_MS} />
    </SlideScaffold>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
  },
  cards: {
    flexDirection: "row",
    gap: 10,
    marginTop: 24,
  },
  statCard: { flex: 1 },
});
