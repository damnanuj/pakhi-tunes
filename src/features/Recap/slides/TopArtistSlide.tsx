import { useEffect, useMemo, type ReactNode } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Clock3, Heart, PieChart } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import ArtworkTile from "../components/ArtworkTile";
import GlassCard from "../components/GlassCard";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import { formatCount } from "../utils/recapFormat";
import type { RecapArtist, RecapSong } from "../types/recap.types";

type TopArtistSlideProps = {
  /** Highest first; only the first three are used. */
  artists: RecapArtist[];
  totalMinutes: number;
  /** Highest first; used to find the top artist's most played song. */
  topSongs: RecapSong[];
};

/** A yellow ring that grows and fades out, on loop. */
function PulseRing({ size, delay }: { size: number; delay: number }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 2400, easing: Easing.out(Easing.quad) }),
        -1
      )
    );
  }, [delay, t]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.28 * t.value }],
    opacity: 0.7 * (1 - t.value),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.ring,
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
    />
  );
}

function MiniStat({
  icon,
  value,
  label,
}: {
  icon: ReactNode;
  value: string;
  label: string;
}) {
  return (
    <GlassCard style={styles.miniStat}>
      {icon}
      <MyText
        weight="900"
        fontSize={moderateScale(20)}
        color={themeColors.dark.onSurface}
        numberOfLines={1}
        style={{ marginTop: 8, fontVariant: ["tabular-nums"] }}
      >
        {value}
      </MyText>
      <MyText
        weight="600"
        fontSize={moderateScale(11)}
        color={themeColors.dark.onSurface}
        numberOfLines={1}
        style={{ opacity: 0.65 }}
      >
        {label}
      </MyText>
    </GlassCard>
  );
}

function isByArtist(song: RecapSong, name: string) {
  const target = name.toLowerCase();
  return song.artist
    .split(",")
    .some((a) => a.trim().toLowerCase() === target);
}

export default function TopArtistSlide({
  artists,
  totalMinutes,
  topSongs,
}: TopArtistSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const avatarSize = Math.min(short * 0.4, 190);
  const nameFontSize = Math.min(short * 0.1, 48);
  const contentWidth = Math.min(width - 40, 460);
  const iconSize = moderateScale(16);

  const [top, ...rest] = artists;
  const runnersUp = rest.slice(0, 2);
  const favSong = useMemo(
    () => (top ? topSongs.find((s) => isByArtist(s, top.name)) : undefined),
    [top, topSongs]
  );

  if (!top) return <View style={styles.root} />;

  const share = totalMinutes > 0 ? Math.round((top.minutes / totalMinutes) * 100) : 0;

  return (
    <View style={styles.root}>
      {/* Faint glows behind the cards only, so the frosted glass reads. */}
      <GlowOrb
        size={short * 0.7}
        top={height * 0.56}
        left={-short * 0.25}
        opacity={0.09}
      />
      <GlowOrb
        size={short * 0.6}
        top={height * 0.68}
        left={width - short * 0.4}
        opacity={0.07}
        delay={1200}
      />

      <View style={styles.content}>
        <SlideLabel>Your #1 artist</SlideLabel>

        <View style={[styles.center, { width: contentWidth }]}>
          <View style={[styles.avatarWrap, { width: avatarSize, height: avatarSize }]}>
            <PulseRing size={avatarSize} delay={900} />
            <PulseRing size={avatarSize} delay={2100} />
            <Animated.View
              entering={ZoomIn.delay(250).springify().damping(12)}
              style={[styles.avatarBorder, { borderRadius: avatarSize / 2 }]}
            >
              <ArtworkTile
                uri={top.imageUrl}
                title={top.name}
                size={avatarSize - 6}
                round
              />
            </Animated.View>
          </View>

          <Animated.View entering={FadeInDown.delay(650).duration(500)}>
            <MyText
              weight="900"
              fontSize={nameFontSize}
              color={themeColors.dark.onSurface}
              textAlign="center"
              numberOfLines={2}
              style={{ marginTop: 22, lineHeight: nameFontSize * 1.1 }}
            >
              {top.name}
            </MyText>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(950).springify().damping(16)}
            style={styles.statRow}
          >
            <MiniStat
              icon={<Clock3 size={iconSize} color={themeColors.dark.accent} />}
              value={formatCount(top.minutes)}
              label="minutes"
            />
            {share > 0 ? (
              <MiniStat
                icon={<PieChart size={iconSize} color={themeColors.dark.accent} />}
                value={`${share}%`}
                label="of your year"
              />
            ) : null}
          </Animated.View>

          {favSong ? (
            <Animated.View
              entering={FadeInDown.delay(1100).springify().damping(16)}
              style={{ alignSelf: "stretch" }}
            >
              <GlassCard style={styles.favRow}>
                <ArtworkTile
                  uri={favSong.artworkUrl}
                  title={favSong.title}
                  size={moderateScale(40)}
                  radius={10}
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <MyText
                    weight="600"
                    fontSize={moderateScale(11)}
                    color={themeColors.dark.onSurface}
                    style={{ opacity: 0.65 }}
                  >
                    Your fave by them
                  </MyText>
                  <MyText
                    weight="800"
                    fontSize={moderateScale(16)}
                    color={themeColors.dark.onSurface}
                    numberOfLines={1}
                  >
                    {favSong.title}
                  </MyText>
                </View>
                <Heart
                  size={iconSize}
                  color={themeColors.dark.accent}
                  fill={themeColors.dark.accent}
                />
              </GlassCard>
            </Animated.View>
          ) : null}

          {runnersUp.length ? (
            <Animated.View
              entering={FadeInDown.delay(1250).springify().damping(16)}
              style={{ alignSelf: "stretch" }}
            >
              <GlassCard style={styles.runnersCard}>
                {runnersUp.map((a, i) => (
                  <View key={a.name} style={styles.runnerRow}>
                    <MyText
                      weight="900"
                      fontSize={moderateScale(15)}
                      color={themeColors.dark.onSurface}
                      style={{ width: moderateScale(28), opacity: 0.6 }}
                    >
                      #{i + 2}
                    </MyText>
                    <ArtworkTile
                      uri={a.imageUrl}
                      title={a.name}
                      size={moderateScale(36)}
                      round
                    />
                    <MyText
                      weight="800"
                      fontSize={moderateScale(15)}
                      color={themeColors.dark.onSurface}
                      numberOfLines={1}
                      style={{ flex: 1 }}
                    >
                      {a.name}
                    </MyText>
                    <MyText
                      weight="700"
                      fontSize={moderateScale(12)}
                      color={themeColors.dark.onSurface}
                      style={{ opacity: 0.6, fontVariant: ["tabular-nums"] }}
                    >
                      {formatCount(a.minutes)} min
                    </MyText>
                  </View>
                ))}
              </GlassCard>
            </Animated.View>
          ) : null}
        </View>

        <Animated.View entering={FadeIn.delay(1600).duration(500)}>
          <MyText
            weight="800"
            fontSize={moderateScale(18)}
            color={themeColors.dark.onSurface}
            textAlign="center"
          >
            They owned your ears. Should we tell them? 👀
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
    paddingHorizontal: 20,
    paddingTop: 96,
    paddingBottom: 56,
  },
  center: {
    alignItems: "center",
  },
  avatarWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarBorder: {
    padding: 3,
    backgroundColor: themeColors.dark.accent,
  },
  ring: {
    position: "absolute",
    borderWidth: 2,
    borderColor: themeColors.dark.accent,
  },
  statRow: {
    flexDirection: "row",
    gap: 10,
    alignSelf: "stretch",
    marginTop: 20,
  },
  miniStat: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 20,
  },
  favRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 20,
  },
  runnersCard: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 4,
  },
  runnerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 6,
  },
});
