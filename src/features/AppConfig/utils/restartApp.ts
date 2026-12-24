import * as Updates from "expo-updates";
import themeColors from "src/utils/theme/colors";
import { useAppRestartStore } from "../store/appRestartStore";
import {
  darkenWindowForRestart,
  restoreWindowBackground,
} from "./restartBackground";

const STOP_PLAYBACK_TIMEOUT_MS = 3000;
/** Longer than any exit animation (300ms), so every screen is really gone. */
const CLOSE_MS = 500;
const CLEAR_MS = 150;
/** Still running this long after the reload call → it didn't happen. */
const RELOAD_TIMEOUT_MS = 10000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Restarts into the downloaded update.
 *
 * All screens are closed before the reload. Android (old architecture) doesn't
 * clear them itself: it asks the old app to, but stops listening right away. A
 * full Home loses that race, so the whole old app stayed on top of the new one,
 * where it could be scrolled but not tapped.
 */
export async function restartApp(stopPlayback?: () => Promise<void>) {
  const { getState, setState } = useAppRestartStore;
  if (getState().phase !== "idle") return;

  setState({ phase: "stopping", hasFailed: false });
  try {
    // → the native player can outlive the reload, so stop it first
    await Promise.race([stopPlayback?.(), wait(STOP_PLAYBACK_TIMEOUT_MS)]);
  } catch {
    // → never a reason to stay on the old version
  }

  // → not available in development: fail without closing the app
  if (Updates.isEnabled && !__DEV__) {
    setState({ phase: "closing" });
    void darkenWindowForRestart();
    await wait(CLOSE_MS);
    setState({ phase: "closed" });
    await wait(CLEAR_MS);
    try {
      await Updates.reloadAsync({
        reloadScreenOptions: {
          backgroundColor: themeColors.dark.background,
          fade: true,
          spinner: { enabled: true, color: themeColors.dark.accent },
        },
      });
      await wait(RELOAD_TIMEOUT_MS);
    } catch {
      // → handled below, like a reload that never came
    }
    void restoreWindowBackground();
  }
  setState({ phase: "idle", hasFailed: true });
}
