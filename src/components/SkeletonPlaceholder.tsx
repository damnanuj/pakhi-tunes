import { useEffect } from "react";
import { Animated, StyleProp, ViewStyle } from "react-native";
import themeColors from "src/utils/theme/colors";

const SKELETON_COLOR = themeColors.dark.surface;
const PULSE_MS = 600;

// → one pulse for every skeleton on screen: they breathe together and cost one animation
const pulse = new Animated.Value(0.4);
let pulseLoop: Animated.CompositeAnimation | null = null;
let visibleCount = 0;

function startPulse() {
  visibleCount += 1;
  if (pulseLoop) return;
  pulseLoop = Animated.loop(
    Animated.sequence([
      Animated.timing(pulse, { toValue: 0.8, duration: PULSE_MS, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.4, duration: PULSE_MS, useNativeDriver: true }),
    ])
  );
  pulseLoop.start();
}

function stopPulse() {
  visibleCount -= 1;
  if (visibleCount > 0) return;
  pulseLoop?.stop();
  pulseLoop = null;
}

interface SkeletonPlaceholderProps {
  width: number;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export default function SkeletonPlaceholder({
  width,
  height,
  borderRadius = 0,
  style,
}: SkeletonPlaceholderProps) {
  useEffect(() => {
    startPulse();
    return stopPulse;
  }, []);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: SKELETON_COLOR,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}
