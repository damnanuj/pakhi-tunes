import { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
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

const ACCENT = themeColors.dark.accent;
const BG = themeColors.dark.background;

type IntroSlideProps = {
  firstName: string;
  year: number;
};

/** A soft yellow orb that drifts and breathes behind the content. */
function GlowOrb({
  size,
  top,
  left,
  opacity,
  delay,
}: {
  size: number;
  top: number;
  left: number;
  opacity: number;
  delay: number;
}) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      )
    );
  }, [delay, t]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -18 * t.value },
      { scale: 1 + 0.12 * t.value },
    ],
    opacity: opacity * (0.7 + 0.3 * t.value),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          top,
          left,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: ACCENT,
        },
        style,
      ]}
    />
  );
}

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
      {/* Background glow */}
      <GlowOrb
        size={short * 0.9}
        top={height * 0.18}
        left={-short * 0.35}
        opacity={0.1}
        delay={0}
      />
      <GlowOrb
        size={short * 0.7}
        top={height * 0.48}
        left={width - short * 0.4}
        opacity={0.08}
        delay={900}
      />

      <View style={styles.content}>
        <Animated.View entering={FadeIn.duration(500)}>
          <MyText
            color={ACCENT}
            fontSize={moderateScale(30)}
            textAlign="center"
            style={{ fontFamily: "NeoNeon" }}
          >
            Pakhi Tunes
          </MyText>
        </Animated.View>

        <View style={styles.center}>
          <Animated.View entering={FadeInDown.delay(150).duration(500)}>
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
