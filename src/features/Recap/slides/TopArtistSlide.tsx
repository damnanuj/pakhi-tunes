import { useEffect } from "react";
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
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import ArtworkTile from "../components/ArtworkTile";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import StatChip from "../components/StatChip";
import { formatCount } from "../utils/recapFormat";
import type { RecapArtist } from "../types/recap.types";

type TopArtistSlideProps = {
  /** Highest first; only the first three are used. */
  artists: RecapArtist[];
};

/** A yellow ring that grows and fades out, on loop. */
function PulseRing({ size, delay }: { size: number; delay: number }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }),
        -1
      )
    );
  }, [delay, t]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.32 * t.value }],
    opacity: 0.85 * (1 - t.value),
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

export default function TopArtistSlide({ artists }: TopArtistSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const avatarSize = Math.min(short * 0.5, 240);
  const nameFontSize = Math.min(short * 0.11, 56);

  const [top, ...rest] = artists;
  if (!top) return <View style={styles.root} />;
  const runnersUp = rest.slice(0, 2);

  return (
    <View style={styles.root}>
      <GlowOrb
        size={short * 0.95}
        top={height * 0.12}
        left={(width - short * 0.95) / 2}
        opacity={0.08}
      />

      <View style={styles.content}>
        <SlideLabel>Your #1 artist</SlideLabel>

        <View style={styles.center}>
          <View
            style={[
              styles.avatarWrap,
              { width: avatarSize, height: avatarSize },
            ]}
          >
            <PulseRing size={avatarSize} delay={900} />
            <PulseRing size={avatarSize} delay={2000} />
            <Animated.View
              entering={ZoomIn.delay(250).springify().damping(12)}
              style={[styles.avatarBorder, { borderRadius: avatarSize / 2 }]}
            >
              <ArtworkTile
                uri={top.imageUrl}
                title={top.name}
                size={avatarSize - 8}
                round
              />
            </Animated.View>
          </View>

          <Animated.View entering={FadeInDown.delay(700).duration(500)}>
            <MyText
              weight="900"
              fontSize={nameFontSize}
              color={themeColors.dark.onSurface}
              textAlign="center"
              numberOfLines={2}
              style={{
                marginTop: 28,
                lineHeight: nameFontSize * 1.1,
                maxWidth: short * 0.9,
              }}
            >
              {top.name}
            </MyText>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(1000).springify().damping(14)}
            style={styles.chipWrap}
          >
            <StatChip label={`${formatCount(top.minutes)} minutes`} />
          </Animated.View>

          <Animated.View entering={FadeIn.delay(1300).duration(500)}>
            <MyText
              weight="700"
              fontSize={moderateScale(18)}
              color={themeColors.dark.onSurface}
              textAlign="center"
              style={{ marginTop: 16 }}
            >
              They owned your ears. Should we tell them? 👀
            </MyText>
          </Animated.View>
        </View>

        {runnersUp.length ? (
          <Animated.View entering={FadeIn.delay(1700).duration(600)}>
            <MyText
              weight="600"
              fontSize={moderateScale(14)}
              color={themeColors.dark.textMuted}
              textAlign="center"
            >
              {runnersUp.map((a, i) => `#${i + 2} ${a.name}`).join("  ·  ")}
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
    paddingHorizontal: 24,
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
    padding: 4,
    backgroundColor: themeColors.dark.accent,
  },
  ring: {
    position: "absolute",
    borderWidth: 3,
    borderColor: themeColors.dark.accent,
  },
  chipWrap: {
    marginTop: 14,
  },
});
