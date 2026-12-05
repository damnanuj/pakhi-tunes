import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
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
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import BrandLockup from "../components/BrandLockup";
import SlideScaffold, { glowPair } from "../components/SlideScaffold";
import { useSlideMetrics } from "../hooks/useSlideMetrics";

const ACCENT = themeColors.dark.accent;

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
  const metrics = useSlideMetrics();
  const { short } = metrics;
  const yearFontSize = Math.min(short * 0.32, 180);
  const digits = String(year).split("");

  return (
    // Faint background glows.
    <SlideScaffold glows={glowPair(metrics, [0.5, 0.58], [0.08, 0.06])} paddingTop={72}>
      <Animated.View entering={FadeIn.duration(500)}>
        <BrandLockup iconSize={34} fontSize={28} />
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
    </SlideScaffold>
  );
}

const styles = StyleSheet.create({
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
