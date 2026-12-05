import { useEffect, useRef } from "react";
import {
  Easing,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type EasingFunction,
} from "react-native-reanimated";

type LoopOptions = {
  /** Value the loop animates to from 0. */
  to?: number;
  delayMs?: number;
  easing?: EasingFunction;
  /** Go back and forth instead of jumping back to 0. */
  reverse?: boolean;
};

/**
 * A shared value that animates 0 → `to` forever (spins, pulses, drifts).
 * The easing is read once, so callers can pass `Easing.inOut(...)` inline
 * without restarting the loop on every render.
 */
export function useLoop(
  durationMs: number,
  { to = 1, delayMs = 0, easing = Easing.linear, reverse = false }: LoopOptions = {}
) {
  const value = useSharedValue(0);
  const easingRef = useRef(easing);

  useEffect(() => {
    value.value = withDelay(
      delayMs,
      withRepeat(withTiming(to, { duration: durationMs, easing: easingRef.current }), -1, reverse)
    );
  }, [delayMs, durationMs, reverse, to, value]);

  return value;
}
