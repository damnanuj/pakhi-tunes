import { useEffect, useRef } from "react";
import { trackRecapEvent } from "../services/recapAnalytics";

type VisitTrackingOptions = {
  year: number | null;
  /** True once the recap data has loaded. */
  loaded: boolean;
  /** Current slide index. */
  index: number;
  slideCount: number;
  /** Marks the recap as viewed (stops the launch popup). */
  markViewed: () => void;
};

/**
 * Everything recorded about one recap visit: viewed + "loaded" once when the
 * data arrives, and the furthest slide reached, sent once when the recap
 * closes (never per slide). All fire-and-forget.
 */
export function useRecapVisitTracking({
  year,
  loaded,
  index,
  slideCount,
  markViewed,
}: VisitTrackingOptions) {
  const loadedTrackedRef = useRef(false);
  useEffect(() => {
    if (loaded && !loadedTrackedRef.current) {
      loadedTrackedRef.current = true;
      markViewed();
      trackRecapEvent(year, "recap_loaded");
    }
  }, [loaded, markViewed, year]);

  const maxSlideRef = useRef(0);
  useEffect(() => {
    maxSlideRef.current = Math.max(maxSlideRef.current, index);
  }, [index]);

  // Read on unmount, so keep the latest values in a ref.
  const latestRef = useRef({ year, slideCount });
  latestRef.current = { year, slideCount };
  useEffect(
    () => () => {
      const { year: y, slideCount: total } = latestRef.current;
      if (loadedTrackedRef.current && total > 0) {
        trackRecapEvent(y, "progress", {
          slide: Math.min(maxSlideRef.current + 1, total),
          total,
        });
      }
    },
    []
  );
}
