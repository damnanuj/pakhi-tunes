import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
} from "react-native-reanimated";
import { Clock3, PieChart } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import ArtworkTile from "../components/ArtworkTile";
import FrostedStat from "../components/FrostedStat";
import SlideLabel from "../components/SlideLabel";
import SlideScaffold, { glowPair } from "../components/SlideScaffold";
import { useLoop } from "../hooks/useLoop";
import { useSlideMetrics } from "../hooks/useSlideMetrics";
import type { RecapArtist, RecapSong } from "../types/recap.types";
import { formatCount, isByArtist } from "../utils/recapFormat";
import FavoriteSongRow from "./parts/FavoriteSongRow";
import RunnersUpCard from "./parts/RunnersUpCard";

const PULSE_MS = 2400;
const PULSE_EASING = Easing.out(Easing.quad);

type TopArtistSlideProps = {
  /** Highest first; only the first three are used. */
  artists: RecapArtist[];
  totalMinutes: number;
  /** Highest first; used to find the top artist's most played song. */
  topSongs: RecapSong[];
};

/** A yellow ring that grows and fades out, on loop. */
function PulseRing({ size, delay }: { size: number; delay: number }) {
  const t = useLoop(PULSE_MS, { delayMs: delay, easing: PULSE_EASING });

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.28 * t.value }],
    opacity: 0.7 * (1 - t.value),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.ring, { width: size, height: size, borderRadius: size / 2 }, style]}
    />
  );
}

export default function TopArtistSlide({ artists, totalMinutes, topSongs }: TopArtistSlideProps) {
  const metrics = useSlideMetrics();
  const { width, short } = metrics;
  const avatarSize = Math.min(short * 0.4, 190);
  const nameFontSize = Math.min(short * 0.1, 48);
  const contentWidth = Math.min(width - 40, 460);
  const iconSize = moderateScale(16);

  const [top, ...rest] = artists;
  const runnersUp = rest.slice(0, 2);
  const favSong = useMemo(
    () => (top ? topSongs.find((s) => isByArtist(s.artist, top.name)) : undefined),
    [top, topSongs]
  );

  if (!top) return <SlideScaffold />;

  const share = totalMinutes > 0 ? Math.round((top.minutes / totalMinutes) * 100) : 0;

  return (
    // Faint glows behind the cards only, so the frosted glass reads.
    <SlideScaffold glows={glowPair(metrics, [0.56, 0.68])} paddingHorizontal={20}>
      <SlideLabel>Your #1 artist</SlideLabel>

      <View style={[styles.center, { width: contentWidth }]}>
        <View style={[styles.avatarWrap, { width: avatarSize, height: avatarSize }]}>
          <PulseRing size={avatarSize} delay={900} />
          <PulseRing size={avatarSize} delay={2100} />
          <Animated.View
            entering={ZoomIn.delay(250).springify().damping(12)}
            style={[styles.avatarBorder, { borderRadius: avatarSize / 2 }]}
          >
            <ArtworkTile uri={top.imageUrl} title={top.name} size={avatarSize - 6} round />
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
          <FrostedStat
            size="compact"
            icon={<Clock3 size={iconSize} color={themeColors.dark.accent} />}
            value={formatCount(top.minutes)}
            label="minutes"
          />
          {share > 0 ? (
            <FrostedStat
              size="compact"
              icon={<PieChart size={iconSize} color={themeColors.dark.accent} />}
              value={`${share}%`}
              label="of your year"
            />
          ) : null}
        </Animated.View>

        {favSong ? (
          <Animated.View
            entering={FadeInDown.delay(1100).springify().damping(16)}
            style={styles.stretch}
          >
            <FavoriteSongRow song={favSong} iconSize={iconSize} />
          </Animated.View>
        ) : null}

        {runnersUp.length ? (
          <Animated.View
            entering={FadeInDown.delay(1250).springify().damping(16)}
            style={styles.stretch}
          >
            <RunnersUpCard artists={runnersUp} />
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
    </SlideScaffold>
  );
}

const styles = StyleSheet.create({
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
  stretch: { alignSelf: "stretch" },
});
