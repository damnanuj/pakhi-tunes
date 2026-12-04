import { useMemo, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Compass, Music2, Users } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlassCard from "../components/GlassCard";
import SlideLabel from "../components/SlideLabel";
import SlideScaffold from "../components/SlideScaffold";
import { useSlideMetrics } from "../hooks/useSlideMetrics";
import { useCountUp } from "../hooks/useCountUp";
import { getDiscoveryLine } from "../utils/recapCopy";
import { formatCount } from "../utils/recapFormat";
import type { RecapLanguage } from "../types/recap.types";
import LanguagesCard from "./parts/LanguagesCard";

const COUNT_DURATION_MS = 1500;
const SONGS_DELAY_MS = 450;
const ARTISTS_DELAY_MS = 650;
const PACE_DELAY_MS = 1500;
const LANG_CARD_DELAY_MS = 1800;
const BAR_STAGGER_MS = 180;
const MAX_LANGUAGES = 3;

type DiscoverySlideProps = {
  year: number;
  uniqueSongs: number;
  uniqueArtists: number;
  /** Highest first. */
  languages: RecapLanguage[];
};

function StatCard({
  icon,
  value,
  label,
  delay,
  fontSize,
  highlight,
}: {
  icon: ReactNode;
  value: number;
  label: string;
  delay: number;
  fontSize: number;
  highlight: boolean;
}) {
  const counted = useCountUp(value, delay + 200, COUNT_DURATION_MS);

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify().damping(15)}
      style={{ flex: 1 }}
    >
      <GlassCard style={styles.statCard}>
        <View
          style={[
            styles.iconBubble,
            highlight ? styles.iconBubbleHot : styles.iconBubbleCool,
          ]}
        >
          {icon}
        </View>
        <MyText
          weight="900"
          fontSize={fontSize}
          color={highlight ? themeColors.dark.accent : themeColors.dark.onSurface}
          style={{
            lineHeight: fontSize * 1.1,
            includeFontPadding: false,
            fontVariant: ["tabular-nums"],
            marginTop: 14,
          }}
        >
          {formatCount(counted)}
        </MyText>
        <MyText
          weight="700"
          fontSize={moderateScale(13)}
          color={themeColors.dark.onSurface}
          style={{ opacity: 0.75 }}
        >
          {label}
        </MyText>
      </GlassCard>
    </Animated.View>
  );
}

export default function DiscoverySlide({
  year,
  uniqueSongs,
  uniqueArtists,
  languages,
}: DiscoverySlideProps) {
  const { width, height, short } = useSlideMetrics();
  const contentWidth = Math.min(width - 40, 460);
  const counterFontSize = Math.min(short * 0.13, 64);
  const iconSize = moderateScale(20);

  const paceLine = useMemo(
    () => getDiscoveryLine(uniqueSongs, year),
    [uniqueSongs, year]
  );

  // Shares are of all language-tagged songs, so they add up to 100%.
  const bars = useMemo(() => {
    const total = languages.reduce((sum, l) => sum + l.songs, 0);
    if (!total) return [];
    return languages
      .slice(0, MAX_LANGUAGES)
      .map((l) => ({ name: l.name, share: l.songs / total }));
  }, [languages]);

  return (
    <SlideScaffold
      glows={[
        { size: short * 0.9, top: height * 0.06, left: -short * 0.3, opacity: 0.08 },
        { size: short * 0.8, top: height * 0.5, left: width - short * 0.5, opacity: 0.06, delay: 1200 },
      ]}
      paddingHorizontal={20}
    >
      <SlideLabel>You get around 😏</SlideLabel>

      <View style={[styles.stack, { width: contentWidth }]}>
        <View style={styles.statRow}>
          <StatCard
            icon={<Music2 size={iconSize} color={themeColors.dark.onAccent} />}
            value={uniqueSongs}
            label={uniqueSongs === 1 ? "song listened" : "songs listened"}
            delay={SONGS_DELAY_MS}
            fontSize={counterFontSize}
            highlight
          />
          <StatCard
            icon={<Users size={iconSize} color={themeColors.dark.onSurface} />}
            value={uniqueArtists}
            label={uniqueArtists === 1 ? "artist listened" : "artists listened"}
            delay={ARTISTS_DELAY_MS}
            fontSize={counterFontSize}
            highlight={false}
          />
        </View>

        <Animated.View entering={FadeInDown.delay(PACE_DELAY_MS).springify().damping(16)}>
          <GlassCard style={styles.pacePill}>
            <Compass size={moderateScale(18)} color={themeColors.dark.accent} />
            <MyText
              weight="800"
              fontSize={moderateScale(15)}
              color={themeColors.dark.onSurface}
              style={{ flex: 1 }}
            >
              {paceLine}
            </MyText>
          </GlassCard>
        </Animated.View>

        {bars.length ? (
          <Animated.View
            entering={FadeInDown.delay(LANG_CARD_DELAY_MS).springify().damping(16)}
          >
            <LanguagesCard
              bars={bars}
              startDelayMs={LANG_CARD_DELAY_MS + 300}
              staggerMs={BAR_STAGGER_MS}
            />
          </Animated.View>
        ) : null}
      </View>

      {bars.length ? (
        <Animated.View
          entering={FadeIn.delay(
            LANG_CARD_DELAY_MS + 300 + bars.length * BAR_STAGGER_MS + 700
          ).duration(600)}
        >
          <MyText
            weight="800"
            fontSize={moderateScale(18)}
            color={themeColors.dark.onSurface}
            textAlign="center"
          >
            {bars[0].name} ran your year 🔥
          </MyText>
        </Animated.View>
      ) : (
        // Keeps the space-between layout when there is no language line.
        <View />
      )}
    </SlideScaffold>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 14,
  },
  statRow: {
    flexDirection: "row",
    gap: 14,
  },
  statCard: {
    padding: 18,
    minHeight: 160,
    justifyContent: "flex-end",
  },
  iconBubble: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBubbleHot: {
    backgroundColor: themeColors.dark.accent,
  },
  iconBubbleCool: {
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  pacePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 999,
  },
});
