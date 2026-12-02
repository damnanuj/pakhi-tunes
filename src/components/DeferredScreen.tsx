import { type ReactNode, useEffect, useState } from "react";
import { InteractionManager } from "react-native";

type DeferredScreenProps = {
  /** Cheap placeholder shown while the screen mounts for the first time. */
  fallback: ReactNode;
  children: ReactNode;
};

/**
 * Renders `fallback` on the first frame, then `children`.
 *
 * Tab screens mount on their first visit. Mounting a full page in the same
 * frame as the tab press makes the switch feel stuck; showing a skeleton first
 * lets the tab change appear at once, and the real page fills in right after.
 * Only the first mount is deferred: tab screens stay mounted afterwards.
 */
export default function DeferredScreen({ fallback, children }: DeferredScreenProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void } | null = null;
    const frame = requestAnimationFrame(() => {
      task = InteractionManager.runAfterInteractions(() => {
        if (!cancelled) setReady(true);
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      task?.cancel();
    };
  }, []);

  return <>{ready ? children : fallback}</>;
}
