import { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import themeColors from "src/utils/theme/colors";

type GlowOrbProps = {
  size: number;
  top: number;
  left: number;
  opacity: number;
  delay?: number;
};

/** A soft yellow orb that drifts and breathes behind slide content. */
export default function GlowOrb({
  size,
  top,
  left,
  opacity,
  delay = 0,
}: GlowOrbProps) {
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
    transform: [{ translateY: -18 * t.value }, { scale: 1 + 0.12 * t.value }],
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
          backgroundColor: themeColors.dark.accent,
        },
        style,
      ]}
    />
  );
}
