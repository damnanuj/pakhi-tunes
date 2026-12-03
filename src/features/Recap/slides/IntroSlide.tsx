import { useEffect } from "react";
import { Image, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import MyText from "src/components/MyText";
import GlowOrb from "../components/GlowOrb";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";

const ACCENT = themeColors.dark.accent;
const BG = themeColors.dark.background;
const PAKHI_BIRD_ICON = require("../../../../assets/images/pakhi-bird-icon.png");

type IntroSlideProps = {
  firstName: string;
  year: number;
};

/** One digit of the year, sliding up into place. */
function YearDigit({
  digit,
  index,
  fontSize,
}: {
  digit: string;
  index: number;
  fontSize: number;
}) {
  return (
    <Animated.View
      entering={FadeInDown.delay(450 + index * 110)
        .springify()
        .damping(14)
        .stiffness(140)}
    >
      <MyText
        weight="900"
        color={ACCENT}
        fontSize={fontSize}
        style={{
          lineHeight: fontSize * 1.05,
          letterSpacing: -fontSize * 0.04,
          includeFontPadding: false,
        }}
      >
        {digit}
      </MyText>
    </Animated.View>
  );
}

/** "Let's go" hint that gently pulses at the bottom. */
function PulseHint() {
  const p = useSharedValue(0);

  useEffect(() => {
    p.value = withDelay(
      1800,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 900 }),
          withTiming(0.35, { duration: 900 })
        ),
        -1
      )
    );
  }, [p]);

  const style = useAnimatedStyle(() => ({ opacity: p.value }));

  return (
    <Animated.View style={style}>
      <MyText
        weight="700"
        fontSize={moderateScale(13)}
        color={themeColors.dark.textMuted}
        textAlign="center"
        style={{ letterSpacing: moderateScale(2), textTransform: "uppercase" }}
      >
        Let's rewind ✨
      </MyText>
    </Animated.View>
  );
}

export default function IntroSlide({ firstName, year }: IntroSlideProps) {
  const { width, height } = useWindowDimensions();
  const short = Math.min(width, height);
  const yearFontSize = Math.min(short * 0.32, 180);
  const digits = String(year).split("");

  return (
    <View style={styles.root}>
      {/* Faint background glows. */}
      <GlowOrb
        size={short * 0.7}
        top={height * 0.5}
        left={-short * 0.25}
        opacity={0.08}
      />
      <GlowOrb
        size={short * 0.6}
        top={height * 0.58}
        left={width - short * 0.4}
        opacity={0.06}
        delay={1200}
      />

      <View style={styles.content}>
        <Animated.View entering={FadeIn.duration(500)} style={styles.brandRow}>
          <Image
            source={PAKHI_BIRD_ICON}
            style={{ width: moderateScale(34), height: moderateScale(34) }}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
          <MyText
            color={ACCENT}
            fontSize={moderateScale(28)}
            style={{ fontFamily: "NeoNeon" }}
          >
            Pakhi Tunes
          </MyText>
        </Animated.View>

        <View style={styles.center}>
          <Animated.View entering={FadeInDown.delay(100).duration(500)}>
            <MyText
              weight="700"
              fontSize={moderateScale(15)}
              color={themeColors.dark.textMuted}
              textAlign="center"
              style={{ marginBottom: 14 }}
            >
              Fresh out the oven: your {year} Recap 🍞
            </MyText>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(350).duration(500)}>
            <MyText
              weight="800"
              fontSize={moderateScale(26)}
              color={themeColors.dark.onSurface}
              textAlign="center"
            >
              Hey {firstName} 👋
            </MyText>
          </Animated.View>

          <View style={styles.yearRow}>
            {digits.map((d, i) => (
              <YearDigit
                key={`${d}-${i}`}
                digit={d}
                index={i}
                fontSize={yearFontSize}
              />
            ))}
          </View>

          <Animated.View entering={FadeInDown.delay(950).duration(500)}>
            <MyText
              weight="800"
              fontSize={moderateScale(22)}
              color={themeColors.dark.onSurface}
              textAlign="center"
            >
              Your year, on repeat.
            </MyText>
          </Animated.View>

          <Animated.View entering={FadeIn.delay(1350).duration(600)}>
            <MyText
              weight="600"
              fontSize={moderateScale(14)}
              color={themeColors.dark.textMuted}
              textAlign="center"
              style={{ marginTop: moderateScale(10) }}
            >
              No ads were harmed in the making. 😌
            </MyText>
          </Animated.View>
        </View>

        <PulseHint />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    overflow: "hidden",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 56,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  center: {
    alignItems: "center",
  },
  yearRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
  },
});
