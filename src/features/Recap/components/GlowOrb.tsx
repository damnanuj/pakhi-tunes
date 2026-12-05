import Animated, { Easing, useAnimatedStyle } from "react-native-reanimated";
import themeColors from "src/utils/theme/colors";
import { useLoop } from "../hooks/useLoop";

const DRIFT_MS = 4200;
const DRIFT_EASING = Easing.inOut(Easing.sin);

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
  const t = useLoop(DRIFT_MS, { delayMs: delay, easing: DRIFT_EASING, reverse: true });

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
