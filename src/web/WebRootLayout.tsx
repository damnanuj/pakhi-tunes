import { useEffect, useState } from "react";
import RootLayout from "../../app/_layout";
import { useKeepScreens } from "./keepScreens";

export { ErrorBoundary } from "expo-router";

/**
 * The mobile layout, drawn only in the browser: page files are made on a
 * computer without a screen, where every size would come out as zero.
 *
 * The app's unstable_settings are left out: they put an empty tabs screen under
 * a refreshed page, and going back to it shows Home with a wrong address.
 * backButton.ts takes care of going back.
 *
 * metro.web.config.js puts it in place of app/_layout.tsx. It can't live in
 * app/, because the router adds every file there to the Android app too.
 */
export default function WebRootLayout() {
  const [isInBrowser, setIsInBrowser] = useState(false);
  useEffect(() => setIsInBrowser(true), []);
  useKeepScreens();
  return isInBrowser ? <RootLayout /> : null;
}
