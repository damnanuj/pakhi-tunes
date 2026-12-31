import { InteractionManager } from "react-native";

/**
 * In a browser every running animation counts as an interaction, also endless
 * ones like the snow, so "after interactions" would never come. Run after the
 * next frame instead.
 */
if (typeof document !== "undefined") {
  InteractionManager.runAfterInteractions = (task) => {
    let isCancelled = false;
    const finished = new Promise<void>((resolve) => {
      requestAnimationFrame(() =>
        setTimeout(() => {
          if (!isCancelled) {
            if (typeof task === "function") void task();
            else void task?.gen();
          }
          resolve();
        }, 0)
      );
    });
    return {
      then: (onFulfilled, onRejected) => finished.then(onFulfilled, onRejected),
      done: () => {},
      cancel: () => {
        isCancelled = true;
      },
    };
  };
}
