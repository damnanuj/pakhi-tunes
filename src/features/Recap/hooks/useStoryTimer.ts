import { useCallback, useEffect } from "react";
import {
  Easing,
  cancelAnimation,
  runOnJS,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type StoryTimerOptions = {
  /** Current slide; a change restarts the timer from zero. */
  index: number;
  /** Bumped to restart the current slide (e.g. Replay). */
  replayKey: number;
  slideCount: number;
  durationMs: number;
  /** Called when a slide's time runs out (not on the last slide). */
  onNext: () => void;
};

/**
 * Stories-style timer: `progress` fills 0 → 1 over `durationMs`, then calls
 * `onNext`. The last slide just fills and stays. `pause`/`resume` hold and
 * continue from the same point.
 */
export function useStoryTimer({
  index,
  replayKey,
  slideCount,
  durationMs,
  onNext,
}: StoryTimerOptions) {
  const progress = useSharedValue(0);
  const isLastSlide = index === slideCount - 1;

  const run = useCallback(
    (from: number) => {
      progress.value = withTiming(
        1,
        { duration: (1 - from) * durationMs, easing: Easing.linear },
        (finished) => {
          if (finished && !isLastSlide) runOnJS(onNext)();
        }
      );
    },
    [durationMs, isLastSlide, onNext, progress]
  );

  useEffect(() => {
    if (!slideCount) return;
    progress.value = 0;
    run(0);
    return () => cancelAnimation(progress);
  }, [index, replayKey, slideCount, run, progress]);

  const pause = useCallback(() => cancelAnimation(progress), [progress]);
  const resume = useCallback(() => {
    if (progress.value < 1) run(progress.value);
  }, [progress, run]);

  return { progress, pause, resume, isLastSlide };
}
