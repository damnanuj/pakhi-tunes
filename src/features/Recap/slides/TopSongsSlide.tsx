import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  FadeIn,
  FadeInRight,
  ZoomIn,
} from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import ArtworkTile from "../components/ArtworkTile";
import GlassCard from "../components/GlassCard";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import { formatCount } from "../utils/recapFormat";
import type { RecapSong } from "../types/recap.types";

type TopSong = RecapSong & { minutes: number };

type TopSongsSlideProps = {
  /** Highest first; only the first five are used. */
  songs: TopSong[];
};

function TopCard({ song, artSize }: { song: TopSong; artSize: number }) {
  return (
    <Animated.View
      entering={ZoomIn.delay(250).springify().damping(13)}
      style={styles.topCard}
    >
      <MyText
        weight="900"
        fontSize={moderateScale(30)}
        color={themeColors.dark.onAccent}
        numberOfLines={1}
        style={{ includeFontPadding: false, flexShrink: 0 }}
      >
        #1
      </MyText>
      <ArtworkTile uri={song.artworkUrl} title={song.title} size={artSize} />
      <View style={styles.textCol}>
        <MyText
          weight="900"
          fontSize={moderateScale(20)}
          color={themeColors.dark.onAccent}
          numberOfLines={1}
        >
          {song.title}
        </MyText>
        <MyText
          weight="600"
          fontSize={moderateScale(13)}
          color={themeColors.dark.onAccent}
          numberOfLines={1}
          style={{ opacity: 0.7 }}
        >
          {song.artist}
        </MyText>
        <MyText
          weight="800"
          fontSize={moderateScale(13)}
          color={themeColors.dark.onAccent}
          style={{ marginTop: 4 }}
        >
          {formatCount(song.minutes)} min
        </MyText>
      </View>
    </Animated.View>
  );
}

function SongRow({
  song,
  rank,
  artSize,
  delay,
}: {
  song: TopSong;
  rank: number;
  artSize: number;
  delay: number;
}) {
  return (
    <Animated.View entering={FadeInRight.delay(delay).springify().damping(16)}>
      <GlassCard style={styles.row}>
        <MyText
          weight="900"
          fontSize={moderateScale(20)}
          color={themeColors.dark.accent}
          numberOfLines={1}
          style={{ width: moderateScale(36), flexShrink: 0 }}
        >
          #{rank}
        </MyText>
        <ArtworkTile uri={song.artworkUrl} title={song.title} size={artSize} />
        <View style={styles.textCol}>
          <MyText
            weight="800"
            fontSize={moderateScale(16)}
            color={themeColors.dark.onSurface}
            numberOfLines={1}
          >
            {song.title}
          </MyText>
          <MyText
            weight="500"
            fontSize={moderateScale(12)}
            color={themeColors.dark.onSurface}
            numberOfLines={1}
            style={{ opacity: 0.65 }}
          >
            {song.artist}
          </MyText>
        </View>
        <MyText
          weight="700"
          fontSize={moderateScale(12)}
          color={themeColors.dark.onSurface}
          style={{ opacity: 0.65 }}
        >
          {formatCount(song.minutes)} min
        </MyText>
      </GlassCard>
    </Animated.View>
  );
}

export default function TopSongsSlide({ songs }: TopSongsSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const listWidth = Math.min(width - 40, 520);
  const topArt = Math.min(short * 0.2, 96);
  const rowArt = Math.min(short * 0.12, 56);

  const [first, ...others] = songs.slice(0, 5);
  if (!first) return <View style={styles.root} />;

  return (
    <View style={styles.root}>
      {/* Faint glows behind the list so the frosted rows read. */}
      <GlowOrb
        size={short * 0.7}
        top={height * 0.42}
        left={-short * 0.25}
        opacity={0.09}
      />
      <GlowOrb
        size={short * 0.6}
        top={height * 0.6}
        left={width - short * 0.4}
        opacity={0.07}
        delay={1200}
      />

      <View style={styles.content}>
        <SlideLabel>Your 2026 soundtrack</SlideLabel>

        <View style={[styles.list, { width: listWidth }]}>
          <TopCard song={first} artSize={topArt} />
          {others.map((song, i) => (
            <SongRow
              key={song.songId}
              song={song}
              rank={i + 2}
              artSize={rowArt}
              delay={650 + i * 130}
            />
          ))}
        </View>

        <Animated.View entering={FadeIn.delay(1500).duration(600)}>
          <MyText
            weight="700"
            fontSize={moderateScale(18)}
            color={themeColors.dark.onSurface}
            textAlign="center"
          >
            #1 didn't stand a chance. 🏆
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
  list: {
    gap: 10,
  },
  topCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: themeColors.dark.accent,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  textCol: {
    flex: 1,
    minWidth: 0,
  },
});
