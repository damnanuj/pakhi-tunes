import { useWindowDimensions } from "react-native";

/** Window size plus `short`, the smaller side, which slides scale from. */
export function useSlideMetrics() {
  const { width, height } = useWindowDimensions();
  return { width, height, short: Math.min(width, height) };
}

export type SlideMetrics = ReturnType<typeof useSlideMetrics>;
