import * as SystemUI from "expo-system-ui";
import themeColors from "src/utils/theme/colors";

const RESTART_BACKGROUND = themeColors.dark.background;

/**
 * Between the old app closing and the new one drawing, only the phone's own
 * window background shows, which is white in light mode. Keep it dark.
 */
export async function darkenWindowForRestart() {
  try {
    await SystemUI.setBackgroundColorAsync(RESTART_BACKGROUND);
  } catch {
    // → cosmetic only, never blocks the restart
  }
}

/** Back to the phone's default. Does nothing unless a restart changed it. */
export async function restoreWindowBackground() {
  try {
    const current = await SystemUI.getBackgroundColorAsync();
    if (current === RESTART_BACKGROUND) {
      await SystemUI.setBackgroundColorAsync(null);
    }
  } catch {
    // → cosmetic only
  }
}
