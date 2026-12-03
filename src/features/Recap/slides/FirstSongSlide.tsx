import { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInLeft,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import ArtworkTile from "../components/ArtworkTile";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import StatChip from "../components/StatChip";
import { formatRecapDate } from "../utils/recapFormat";

const GROOVES = [0.92, 0.8, 0.68, 0.56];

type FirstSongSlideProps = {
  title: string;
  artist: string;
  artworkUrl: string;
  firstPlayedAt: string;
};

/** A vinyl record that spins forever, with the artwork as its centre label. */
function Vinyl({
  size,
  title,
  artworkUrl,
}: {
  size: number;
  title: string;
  artworkUrl: string;
}) {
  const spin = useSharedValue(0);

  useEffect(() => {
    spin.value = withRepeat(
      withTiming(360, { duration: 7000, easing: Easing.linear }),
      -1
    );
  }, [spin]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  const labelSize = size * 0.4;
  const holeSize = size * 0.05;

  return (
    <Animated.View
      style={[
        styles.disc,
        { width: size, height: size, borderRadius: size / 2 },
        spinStyle,
      ]}
    >
      {GROOVES.map((g) => (
        <View
          key={g}
          style={[
            styles.groove,
            {
              width: size * g,
              height: size * g,
              borderRadius: (size * g) / 2,
            },
          ]}
        />
      ))}
      {/* A faint highlight so the spin reads as motion. */}
      <View
        style={[
          styles.shine,
          { width: size * 0.5, height: size * 0.08, top: size * 0.16 },
        ]}
      />
      <ArtworkTile uri={artworkUrl} title={title} size={labelSize} round />
      <View
        style={[
          styles.hole,
          { width: holeSize, height: holeSize, borderRadius: holeSize / 2 },
        ]}
      />
    </Animated.View>
  );
}

export default function FirstSongSlide({
  title,
  artist,
  artworkUrl,
  firstPlayedAt,
}: FirstSongSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const discSize = Math.min(short * 0.66, 320);
  const date = formatRecapDate(firstPlayedAt);

  return (
    <View style={styles.root}>
      <GlowOrb
        size={short * 0.8}
        top={height * 0.22}
        left={width * 0.35}
        opacity={0.07}
      />

      <View style={styles.content}>
        <SlideLabel>Where it all began</SlideLabel>

        <View style={styles.center}>
          <Animated.View
            entering={FadeInLeft.delay(200).springify().damping(16)}
          >
            <Vinyl size={discSize} title={title} artworkUrl={artworkUrl} />
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(700).duration(500)}
            style={styles.titleBlock}
          >
            <MyText
              weight="900"
              fontSize={moderateScale(30)}
              color={themeColors.dark.onSurface}
              textAlign="center"
              numberOfLines={2}
            >
              {title}
            </MyText>
            <MyText
              weight="600"
              fontSize={moderateScale(16)}
              color={themeColors.dark.textMuted}
              textAlign="center"
              numberOfLines={1}
            >
              {artist}
            </MyText>
          </Animated.View>

          {date ? (
            <Animated.View
              entering={FadeInDown.delay(1000).springify().damping(14)}
              style={styles.chipWrap}
            >
              <StatChip label={`First played ${date}`} />
            </Animated.View>
          ) : null}
        </View>

        <Animated.View entering={FadeIn.delay(1400).duration(600)}>
          <MyText
            weight="700"
            fontSize={moderateScale(18)}
            color={themeColors.dark.onSurface}
            textAlign="center"
          >
            Look how far you've come 🥹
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
  center: {
    alignItems: "center",
  },
  disc: {
    backgroundColor: "#0d0d0d",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#262626",
  },
  groove: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
  shine: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    transform: [{ rotate: "-20deg" }],
  },
  hole: {
    position: "absolute",
    backgroundColor: themeColors.dark.background,
    borderWidth: 1,
    borderColor: themeColors.dark.accent,
  },
  titleBlock: {
    marginTop: 28,
    alignItems: "center",
    gap: 4,
  },
  chipWrap: {
    marginTop: 18,
  },
});
