import { useEffect, useState } from "react";
import RootLayout, { unstable_settings } from "../../app/_layout";

export { ErrorBoundary } from "expo-router";
export { unstable_settings };

/**
 * The mobile layout, drawn only in the browser: page files are made on a
 * computer without a screen, where every size would come out as zero.
 *
 * metro.web.config.js puts it in place of app/_layout.tsx. It can't live in
 * app/, because the router adds every file there to the Android app too.
 */
export default function WebRootLayout() {
  const [isInBrowser, setIsInBrowser] = useState(false);
  useEffect(() => setIsInBrowser(true), []);
  return isInBrowser ? <RootLayout /> : null;
}
