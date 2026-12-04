import { useEffect, useState } from "react";
import { InteractionManager } from "react-native";
import { useRouter, useSegments } from "expo-router";
import { useAppConfig } from "src/features/AppConfig/hooks/useAppConfig";
import { useRecapAvailability } from "../hooks/useRecapAvailability";
import { useRecapViewed } from "../queries/recapQuery";
import { trackRecapEvent } from "../services/recapAnalytics";
import RecapPromoDialog from "./RecapPromoDialog";

/** Short pause once the screen has finished rendering and animating. */
const SETTLE_DELAY_MS = 300;

/**
 * Per app session, shared by every render of the gate. Kept outside React so
 * a remount can never bring the popup back or count it twice; both reset only
 * when the app is restarted ("Later" asks again next launch).
 */
const session = { dismissed: false, shownTracked: false };

/**
 * Shows the recap popup on launch until the user has opened their recap.
 * Mounted once in the root layout and only shown on the main tabs.
 * Never shown alongside the update dialog.
 */
export default function RecapPromoGate() {
  const router = useRouter();
  const segments = useSegments();
  const { data: appConfig } = useAppConfig();
  const { available, year, userId } = useRecapAvailability();
  const { data: viewed } = useRecapViewed(available ? year : null, userId);
  const [dismissed, setDismissed] = useState(session.dismissed);
  const [ready, setReady] = useState(false);

  const onMainTabs = segments[0] === "(tabs)";
  const updateDue = Boolean(appConfig?.forceUpdate || appConfig?.updateAvailable);
  const eligible =
    available && year !== null && viewed === false && !updateDue && onMainTabs;

  // Wait for launch rendering and transitions to finish, then a brief pause.
  useEffect(() => {
    if (!eligible || ready || dismissed) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const task = InteractionManager.runAfterInteractions(() => {
      timer = setTimeout(() => setReady(true), SETTLE_DELAY_MS);
    });
    return () => {
      task.cancel();
      if (timer) clearTimeout(timer);
    };
  }, [eligible, ready, dismissed]);

  const visible = eligible && ready && !dismissed;

  // Counted once per app session, when the popup actually appears.
  useEffect(() => {
    if (visible && !session.shownTracked) {
      session.shownTracked = true;
      trackRecapEvent(year, "popup_shown");
    }
  }, [visible, year]);

  // Closes for the rest of the session. Returns false if it was already
  // closed, so a double-fired tap is never counted twice.
  const dismiss = () => {
    if (session.dismissed) return false;
    session.dismissed = true;
    setDismissed(true);
    return true;
  };

  if (!visible || year === null) return null;

  return (
    <RecapPromoDialog
      open
      year={year}
      onView={() => {
        if (!dismiss()) return;
        trackRecapEvent(year, "play_clicked");
        router.push("/recap");
      }}
      onLater={() => {
        if (dismiss()) trackRecapEvent(year, "later_clicked");
      }}
    />
  );
}
