import { useEffect, useMemo, type ReactNode } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { Compass, Music2, Users } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlassCard from "../components/GlassCard";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import { useCountUp } from "../hooks/useCountUp";
import { getDiscoveryLine } from "../utils/recapCopy";
import { formatCount } from "../utils/recapFormat";
import type { RecapLanguage } from "../types/recap.types";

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

function LanguageBar({
  name,
  share,
  delay,
  isTop,
}: {
  name: string;
  share: number;
  delay: number;
  isTop: boolean;
}) {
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
        <MyText
          weight="800"
          fontSize={moderateScale(14)}
          color={themeColors.dark.onSurface}
        >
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
          style={[
            styles.barFill,
            isTop ? styles.barFillTop : styles.barFillRest,
            fillStyle,
          ]}
        />
      </View>
    </View>
  );
}

export default function DiscoverySlide({
  year,
  uniqueSongs,
  uniqueArtists,
  languages,
}: DiscoverySlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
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
    <View style={styles.root}>
      <GlowOrb
        size={short * 0.9}
        top={height * 0.06}
        left={-short * 0.3}
        opacity={0.08}
      />
      <GlowOrb
        size={short * 0.8}
        top={height * 0.5}
        left={width - short * 0.5}
        opacity={0.06}
        delay={1200}
      />

      <View style={styles.content}>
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
              <GlassCard style={styles.langCard}>
                <MyText
                  weight="700"
                  fontSize={moderateScale(11)}
                  color={themeColors.dark.onSurface}
                  style={{
                    opacity: 0.6,
                    letterSpacing: moderateScale(1.5),
                    textTransform: "uppercase",
                  }}
                >
                  Your languages
                </MyText>
                {bars.map((b, i) => (
                  <LanguageBar
                    key={b.name}
                    name={b.name}
                    share={b.share}
                    delay={LANG_CARD_DELAY_MS + 300 + i * BAR_STAGGER_MS}
                    isTop={i === 0}
                  />
                ))}
              </GlassCard>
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
          <View />
        )}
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
    paddingBottom: 56,
  },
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
  langCard: {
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
