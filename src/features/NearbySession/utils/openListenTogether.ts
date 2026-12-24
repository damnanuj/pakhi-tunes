import type { Router } from "expo-router";
import { selectRoomCode, useNearbySessionStore } from "../store/nearbySessionStore";

export type ListenTogetherTab = "nearby" | "room";

/** The tab that shows what this phone is in right now. */
export const selectListenTogetherTab = (
  state: Parameters<typeof selectRoomCode>[0]
): ListenTogetherTab => (selectRoomCode(state) ? "room" : "nearby");

export function openListenTogether(router: Router) {
  const tab = selectListenTogetherTab(useNearbySessionStore.getState());
  router.push({ pathname: "/home/nearby", params: { tab } });
}
