import { memo, useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { Snowflake } from "@tamagui/lucide-icons";

const FLAKE_COUNT = 32;
const MAX_FLAKE_SIZE = 14;

/** Every fourth flake is a drawn snowflake, the rest are small soft dots. */
const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, i) => {
  const isIcon = i % 4 === 0;
  return {
    isIcon,
    size: isIcon ? 10 + Math.random() * 4 : 3 + Math.random() * 3,
    // One flake per column, so they never bunch up on one side.
    left: (i + Math.random()) / FLAKE_COUNT,
    opacity: 0.25 + Math.random() * 0.3,
    sway: 8 + Math.random() * 14,
    duration: 9000 + Math.random() * 7000,
    // Where in its fall the flake starts (0 top, 1 bottom); golden-ratio steps spread them evenly.
    phase: (i * 0.618034) % 1,
  };
});

/**
 * Light snow over the whole app. Mounted once in the root layout (never per
 * screen), so every screen shares the same flakes and they keep falling while
 * you navigate. Touches pass through and it runs on the native thread.
 *
 * While the phone is locked nothing is drawn but the animation clock runs on, so
 * after unlocking every loop restarts at 0 together. Each flake's own `phase`
 * keeps them spread over the screen then, instead of all dropping from the top.
 */
function Snowfall() {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const falls = useRef(FLAKES.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (reduceMotion) return;
    const animations = falls.map((fall, i) =>
      Animated.loop(
        Animated.timing(fall, {
          toValue: 1,
          duration: FLAKES[i].duration,
          easing: Easing.linear,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ),
    );
    animations.forEach((animation) => animation.start());
    return () => animations.forEach((animation) => animation.stop());
  }, [falls, reduceMotion]);

  if (reduceMotion) return null;

  const fallHeight = height + MAX_FLAKE_SIZE;

  return (
    <View
      style={styles.layer}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {FLAKES.map((flake, i) => (
        <Animated.View
          key={i}
          style={[
            styles.flake,
            {
              left: flake.left * width,
              opacity: flake.opacity,
              transform: [
                {
                  translateY: falls[i].interpolate({
                    // → from its phase to the bottom, back to the top, down to its phase again
                    inputRange: [0, 1 - flake.phase, 1 - flake.phase, 1],
                    outputRange: [flake.phase * fallHeight, fallHeight, 0, flake.phase * fallHeight],
                  }),
                },
                {
                  translateX: falls[i].interpolate({
                    inputRange: [0, 0.25, 0.5, 0.75, 1],
                    outputRange: [0, flake.sway, 0, -flake.sway, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {flake.isIcon ? (
            <Snowflake size={flake.size} color="#fff" />
          ) : (
            <View
              style={{
                width: flake.size,
                height: flake.size,
                borderRadius: flake.size / 2,
                backgroundColor: "#fff",
              }}
            />
          )}
        </Animated.View>
      ))}
    </View>
  );
}

export default memo(Snowfall);

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  flake: {
    position: "absolute",
    top: -MAX_FLAKE_SIZE,
  },
});
