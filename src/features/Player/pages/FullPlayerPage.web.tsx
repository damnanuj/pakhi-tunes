import { useState } from "react";
import { Redirect } from "expo-router";
import { useNearbySessionStore } from "src/features/NearbySession/store/nearbySessionStore";
import { usePlayerStore } from "../store/playerStore";
// @ts-expect-error: the ending picks the app's own file instead of this one
import AppFullPlayerPage from "./FullPlayerPage.tsx";

/**
 * On the web /player can be opened without a song: an old bookmark, or a
 * refresh after the player was closed. Home is shown instead.
 */
export default function FullPlayerPage() {
  const [openedEmpty] = useState(
    () =>
      !usePlayerStore.getState().activeTrack &&
      useNearbySessionStore.getState().role !== "listener"
  );
  return openedEmpty ? <Redirect href="/home" /> : <AppFullPlayerPage />;
}
