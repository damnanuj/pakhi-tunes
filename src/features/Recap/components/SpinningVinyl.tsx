import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useLoop } from "../hooks/useLoop";

const GROOVES = [0.92, 0.8, 0.7];

/** A vinyl record that spins forever, with any content as its centre label. */
export default function SpinningVinyl({
  size,
  children,
  durationMs = 7000,
}: {
  size: number;
  /** The centre label, sized by the caller (about 60% of size fits the grooves). */
  children: ReactNode;
  durationMs?: number;
}) {
  const spin = useLoop(durationMs, { to: 360 });

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  return (
    <Animated.View
      style={[
        styles.disc,
        { width: size, height: size, borderRadius: size / 2 },
        spinStyle,
      ]}
    >
      {GROOVES.map((g) => (
        <View
          key={g}
          style={[
            styles.groove,
            { width: size * g, height: size * g, borderRadius: (size * g) / 2 },
          ]}
        />
      ))}
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  disc: {
    backgroundColor: "#0d0d0d",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#262626",
  },
  groove: {
    position: "absolute",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
  },
});
