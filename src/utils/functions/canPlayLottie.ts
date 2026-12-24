import { UIManager } from "react-native";

/** False on builds made before the Lottie native module was added. */
export function canPlayLottie() {
  try {
    return UIManager.getViewManagerConfig?.("LottieAnimationView") != null;
  } catch {
    return false;
  }
}
