import config from "tamagui.config";

/**
 * Makes `flex={1}` share space the way phones do. Tamagui's browser default
 * gives the side with more content more room, which cut off "Up next" in the
 * player. Must load before any component.
 */
(config.settings as { styleCompat?: "react-native" }).styleCompat = "react-native";

// → "0%" instead of its "0px": a block without a fixed height keeps the height
// of its content, as on phones
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = "html:root ._fb-0px { flex-basis: 0%; }";
  document.head.append(style);
}
