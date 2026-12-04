import { useEffect, useState } from "react";
import { InteractionManager } from "react-native";
import { useRouter } from "expo-router";
import { useAppConfig } from "src/features/AppConfig/hooks/useAppConfig";
import { useRecapAvailability } from "../hooks/useRecapAvailability";
import { useRecapViewed } from "../queries/recapQuery";
import RecapPromoDialog from "./RecapPromoDialog";

/** Short pause once the screen has finished rendering and animating. */
const SETTLE_DELAY_MS = 300;

/**
 * Shows the recap popup on launch until the user has opened their recap.
 * Opens once the first screen has finished rendering, so it does not
 * stutter in during launch. "Maybe later" only hides it for this app session, so it asks
 * again next launch. Never shown alongside the update dialog.
 */
export default function RecapPromoGate() {
  const router = useRouter();
  const { data: appConfig } = useAppConfig();
  const { available, year, userId } = useRecapAvailability();
  const { data: viewed } = useRecapViewed(available ? year : null, userId);
  const [dismissed, setDismissed] = useState(false);
  const [ready, setReady] = useState(false);

  const updateDue = Boolean(appConfig?.forceUpdate || appConfig?.updateAvailable);
  const eligible = available && year !== null && viewed === false && !updateDue;

  // Wait for launch rendering and transitions to finish, then a brief pause.
  useEffect(() => {
    if (!eligible || ready) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const task = InteractionManager.runAfterInteractions(() => {
      timer = setTimeout(() => setReady(true), SETTLE_DELAY_MS);
    });
    return () => {
      task.cancel();
      if (timer) clearTimeout(timer);
    };
  }, [eligible, ready]);

  if (!eligible || !ready || dismissed || year === null) return null;

  return (
    <RecapPromoDialog
      open
      year={year}
      onView={() => {
        setDismissed(true);
        router.push("/recap");
      }}
      onLater={() => setDismissed(true)}
    />
  );
}
