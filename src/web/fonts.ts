import { Asset } from "expo-asset";
import { useState } from "react";

/** One weight: `latin` is made by scripts/make-web-fonts.js, `full` is the app's file. */
type WebFont = { latin: number; full: number };

export const MPLUSRounded1c_100Thin: WebFont = {
  latin: require("./fonts/100Thin.woff2"),
  full: require("@expo-google-fonts/m-plus-rounded-1c/100Thin/MPLUSRounded1c_100Thin.ttf"),
};
export const MPLUSRounded1c_300Light: WebFont = {
  latin: require("./fonts/300Light.woff2"),
  full: require("@expo-google-fonts/m-plus-rounded-1c/300Light/MPLUSRounded1c_300Light.ttf"),
};
export const MPLUSRounded1c_400Regular: WebFont = {
  latin: require("./fonts/400Regular.woff2"),
  full: require("@expo-google-fonts/m-plus-rounded-1c/400Regular/MPLUSRounded1c_400Regular.ttf"),
};
export const MPLUSRounded1c_500Medium: WebFont = {
  latin: require("./fonts/500Medium.woff2"),
  full: require("@expo-google-fonts/m-plus-rounded-1c/500Medium/MPLUSRounded1c_500Medium.ttf"),
};
export const MPLUSRounded1c_700Bold: WebFont = {
  latin: require("./fonts/700Bold.woff2"),
  full: require("@expo-google-fonts/m-plus-rounded-1c/700Bold/MPLUSRounded1c_700Bold.ttf"),
};
export const MPLUSRounded1c_800ExtraBold: WebFont = {
  latin: require("./fonts/800ExtraBold.woff2"),
  full: require("@expo-google-fonts/m-plus-rounded-1c/800ExtraBold/MPLUSRounded1c_800ExtraBold.ttf"),
};
export const MPLUSRounded1c_900Black: WebFont = {
  latin: require("./fonts/900Black.woff2"),
  full: require("@expo-google-fonts/m-plus-rounded-1c/900Black/MPLUSRounded1c_900Black.ttf"),
};

/** Same characters as in scripts/make-web-fonts.js. */
const LATIN = "U+0000-036F, U+1E00-1EFF, U+2000-2E7F";
/** Greek, Cyrillic and Japanese: the full file is fetched only when one of these is shown. */
const OTHERS = "U+0370-052F, U+1F00-1FFF, U+3000-30FF, U+3400-9FFF, U+F900-FAFF, U+FF00-FFEF";

function fontFace(name: string, file: number, range?: string) {
  const url = JSON.stringify(Asset.fromModule(file).uri);
  const unicodeRange = range ? ` unicode-range: ${range};` : "";
  return `@font-face { font-family: "${name}"; src: url(${url}); font-display: swap;${unicodeRange} }`;
}

function addFonts(fonts: Record<string, number | WebFont>) {
  const style = document.createElement("style");
  style.textContent = Object.entries(fonts)
    .flatMap(([name, font]) =>
      typeof font === "object" && "latin" in font
        ? [fontFace(name, font.latin, LATIN), fontFace(name, font.full, OTHERS)]
        : [fontFace(name, font as number)]
    )
    .join("\n");
  document.head.append(style);
}

/**
 * The app waits for all its fonts, which come with it. On the web they are
 * 23 MB of downloads, and a slow one left the page empty for good. Here the
 * page shows at once and the browser fetches only what it uses.
 */
export function useFonts(fonts: Record<string, number | WebFont>): [boolean, Error | null] {
  useState(() => addFonts(fonts));
  return [true, null];
}
