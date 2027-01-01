import { Asset } from "expo-asset";
import { useState } from "react";

export { MPLUSRounded1c_100Thin } from "@expo-google-fonts/m-plus-rounded-1c/100Thin";
export { MPLUSRounded1c_300Light } from "@expo-google-fonts/m-plus-rounded-1c/300Light";
export { MPLUSRounded1c_400Regular } from "@expo-google-fonts/m-plus-rounded-1c/400Regular";
export { MPLUSRounded1c_500Medium } from "@expo-google-fonts/m-plus-rounded-1c/500Medium";
export { MPLUSRounded1c_700Bold } from "@expo-google-fonts/m-plus-rounded-1c/700Bold";
export { MPLUSRounded1c_800ExtraBold } from "@expo-google-fonts/m-plus-rounded-1c/800ExtraBold";
export { MPLUSRounded1c_900Black } from "@expo-google-fonts/m-plus-rounded-1c/900Black";

function addFonts(fonts: Record<string, number>) {
  const style = document.createElement("style");
  style.textContent = Object.entries(fonts)
    .map(([name, file]) => {
      const url = JSON.stringify(Asset.fromModule(file).uri);
      return `@font-face { font-family: "${name}"; src: url(${url}); font-display: swap; }`;
    })
    .join("\n");
  document.head.append(style);
}

/**
 * The app waits for all its fonts, which come with it. On the web they are
 * 23 MB of downloads, and a slow one left the page empty for good. Here the
 * page shows at once and the browser fetches only the weights it uses.
 */
export function useFonts(fonts: Record<string, number>): [boolean, Error | null] {
  useState(() => addFonts(fonts));
  return [true, null];
}
