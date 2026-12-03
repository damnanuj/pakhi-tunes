import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlowOrb from "../components/GlowOrb";
import SlideLabel from "../components/SlideLabel";
import StatChip from "../components/StatChip";
import { formatCount } from "../utils/recapFormat";

type JustGotHereSlideProps = {
  year: number;
  totalMinutes: number;
};

/** Shown instead of the full recap when there is too little listening. */
export default function JustGotHereSlide({
  year,
  totalMinutes,
}: JustGotHereSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const titleSize = Math.min(short * 0.12, 60);

  return (
    <View style={styles.root}>
      <GlowOrb
        size={short * 0.9}
        top={height * 0.2}
        left={(width - short * 0.9) / 2}
        opacity={0.08}
      />

      <View style={styles.content}>
        <SlideLabel>Fresh off the nest</SlideLabel>

        <View style={styles.center}>
          <Animated.View entering={ZoomIn.delay(200).springify().damping(12)}>
            <MyText fontSize={moderateScale(72)} textAlign="center">
              🐣
            </MyText>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500).duration(500)}>
            <MyText
              weight="900"
              fontSize={titleSize}
              color={themeColors.dark.onSurface}
              textAlign="center"
              style={{ lineHeight: titleSize * 1.1, marginTop: 12 }}
            >
              You just got here.
            </MyText>
          </Animated.View>

          {totalMinutes > 0 ? (
            <Animated.View
              entering={FadeInDown.delay(800).springify().damping(14)}
              style={styles.chipWrap}
            >
              <StatChip label={`${formatCount(totalMinutes)} minutes so far`} />
            </Animated.View>
          ) : null}
        </View>

        <Animated.View entering={FadeIn.delay(1200).duration(600)}>
          <MyText
            weight="800"
            fontSize={moderateScale(20)}
            color={themeColors.dark.onSurface}
            textAlign="center"
          >
            {year + 1} is yours. Press play 🔥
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
  chipWrap: {
    marginTop: 18,
  },
});
