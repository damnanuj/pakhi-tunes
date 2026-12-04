import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeInLeft } from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import SlideScaffold from "../components/SlideScaffold";
import { useSlideMetrics } from "../hooks/useSlideMetrics";
import ArtworkTile from "../components/ArtworkTile";
import SlideLabel from "../components/SlideLabel";
import SpinningVinyl from "../components/SpinningVinyl";
import StatChip from "../components/StatChip";
import { formatRecapDate } from "../utils/recapFormat";

type FirstSongSlideProps = {
  title: string;
  artist: string;
  artworkUrl: string;
  firstPlayedAt: string;
};

export default function FirstSongSlide({
  title,
  artist,
  artworkUrl,
  firstPlayedAt,
}: FirstSongSlideProps) {
  const metrics = useSlideMetrics();
  const { width, height, short } = metrics;
  const discSize = Math.min(short * 0.66, 320);
  const date = formatRecapDate(firstPlayedAt);

  return (
    <SlideScaffold glows={[{ size: short * 0.8, top: height * 0.22, left: width * 0.35, opacity: 0.07 }]} paddingBottom={64}>
      <SlideLabel>Where it all began</SlideLabel>

      <View style={styles.center}>
        <Animated.View
          entering={FadeInLeft.delay(200).springify().damping(16)}
        >
          <SpinningVinyl size={discSize}>
            <ArtworkTile uri={artworkUrl} title={title} size={discSize * 0.6} round />
          </SpinningVinyl>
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
    </SlideScaffold>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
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
