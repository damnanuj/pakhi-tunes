import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import themeColors from "src/utils/theme/colors";
import GlowOrb from "./GlowOrb";
import type { SlideMetrics } from "../hooks/useSlideMetrics";

export type GlowSpec = {
  size: number;
  top: number;
  left: number;
  opacity: number;
  delay?: number;
};

/**
 * The two faint glows most slides put behind their frosted cards:
 * one on the left at `topRatio[0]`, one on the right at `topRatio[1]`.
 */
export function glowPair(
  { width, height, short }: SlideMetrics,
  topRatio: [number, number],
  opacity: [number, number] = [0.09, 0.07]
): GlowSpec[] {
  return [
    { size: short * 0.7, top: height * topRatio[0], left: -short * 0.25, opacity: opacity[0] },
    {
      size: short * 0.6,
      top: height * topRatio[1],
      left: width - short * 0.4,
      opacity: opacity[1],
      delay: 1200,
    },
  ];
}

type SlideScaffoldProps = {
  glows?: GlowSpec[];
  paddingHorizontal?: number;
  paddingTop?: number;
  paddingBottom?: number;
  justify?: "space-between" | "center";
  children?: ReactNode;
  /** Rendered over the content (e.g. buttons pinned to the bottom). */
  overlay?: ReactNode;
};

/** Every slide's frame: black background, optional glows, centred column. */
export default function SlideScaffold({
  glows = [],
  paddingHorizontal = 24,
  paddingTop = 96,
  paddingBottom = 56,
  justify = "space-between",
  children,
  overlay,
}: SlideScaffoldProps) {
  return (
    <View style={styles.root}>
      {glows.map((glow, i) => (
        <GlowOrb key={i} {...glow} />
      ))}
      <View
        style={[
          styles.content,
          { paddingHorizontal, paddingTop, paddingBottom, justifyContent: justify },
        ]}
      >
        {children}
      </View>
      {overlay}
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
    alignItems: "center",
  },
});
