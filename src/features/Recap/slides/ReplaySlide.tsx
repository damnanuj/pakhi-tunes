import { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Repeat } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import ArtworkTile from "../components/ArtworkTile";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import { useCountUp } from "../components/useCountUp";
import { formatCount, getReplayLine } from "../utils/recapFormat";

const COUNT_DELAY_MS = 700;
const COUNT_DURATION_MS = 1500;

type ReplaySlideProps = {
  title: string;
  artist: string;
  artworkUrl: string;
  playCount: number;
};

/** A yellow arc spinning around the artwork, like a repeat loop. */
function SpinningArc({ size }: { size: number }) {
  const r = useSharedValue(0);

  useEffect(() => {
    r.value = withRepeat(
      withTiming(360, { duration: 2600, easing: Easing.linear }),
      -1
    );
  }, [r]);

  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${r.value}deg` }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.arc,
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
    />
  );
}

export default function ReplaySlide({
  title,
  artist,
  artworkUrl,
  playCount,
}: ReplaySlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const artSize = Math.min(short * 0.42, 200);
  const ringSize = artSize + 36;
  const countFontSize = Math.min(short * 0.26, 140);
  const badgeSize = moderateScale(46);

  const counted = useCountUp(playCount, COUNT_DELAY_MS, COUNT_DURATION_MS);

  return (
    <View style={styles.root}>
      <GlowOrb
        size={short * 0.7}
        top={height * 0.55}
        left={-short * 0.2}
        opacity={0.08}
      />

      <View style={styles.content}>
        <SlideLabel>On repeat</SlideLabel>

        <View style={styles.center}>
          <View
            style={[styles.artWrap, { width: ringSize, height: ringSize }]}
          >
            <SpinningArc size={ringSize} />
            <Animated.View entering={ZoomIn.delay(200).springify().damping(13)}>
              <ArtworkTile
                uri={artworkUrl}
                title={title}
                size={artSize}
                round
              />
            </Animated.View>
            <Animated.View
              entering={ZoomIn.delay(600).springify()}
              style={[
                styles.badge,
                {
                  width: badgeSize,
                  height: badgeSize,
                  borderRadius: badgeSize / 2,
                },
              ]}
            >
              <Repeat
                size={moderateScale(22)}
                color={themeColors.dark.onAccent}
              />
            </Animated.View>
          </View>

          <Animated.View
            entering={FadeIn.delay(COUNT_DELAY_MS - 150).duration(300)}
          >
            <MyText
              weight="900"
              fontSize={countFontSize}
              color={themeColors.dark.accent}
              textAlign="center"
              style={{
                lineHeight: countFontSize * 1.1,
                includeFontPadding: false,
                fontVariant: ["tabular-nums"],
                marginTop: 12,
              }}
            >
              {formatCount(counted)}×
            </MyText>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(COUNT_DELAY_MS + 400).duration(500)}
          >
            <MyText
              weight="700"
              fontSize={moderateScale(18)}
              color={themeColors.dark.onSurface}
              textAlign="center"
              style={{ maxWidth: short * 0.85 }}
            >
              You played{" "}
              <MyText
                weight="900"
                fontSize={moderateScale(18)}
                color={themeColors.dark.accent}
              >
                {title}
              </MyText>{" "}
              {playCount} times
            </MyText>
            <MyText
              weight="500"
              fontSize={moderateScale(14)}
              color={themeColors.dark.textMuted}
              textAlign="center"
              numberOfLines={1}
              style={{ marginTop: 4 }}
            >
              {artist}
            </MyText>
          </Animated.View>
        </View>

        <Animated.View
          entering={FadeIn.delay(COUNT_DELAY_MS + COUNT_DURATION_MS).duration(600)}
        >
          <MyText
            weight="800"
            fontSize={moderateScale(20)}
            color={themeColors.dark.onSurface}
            textAlign="center"
          >
            {getReplayLine(playCount)}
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
  artWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  arc: {
    position: "absolute",
    borderWidth: 4,
    borderColor: themeColors.dark.accent,
    borderTopColor: "transparent",
    borderLeftColor: "transparent",
  },
  badge: {
    position: "absolute",
    right: 4,
    bottom: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: themeColors.dark.accent,
    borderWidth: 3,
    borderColor: themeColors.dark.background,
  },
});
