import { useEffect } from "react";
import { AppState } from "react-native";
import { create } from "zustand";

/**
 * → goes up when Home should look at its rows again: a song was really listened to,
 * or the app came back to the front. Rows that are out of date then refetch once
 * (see useRefetchStaleOnFocus), also after an earlier refresh failed.
 */
export const useHomeRefreshStore = create<{ round: number }>()(() => ({ round: 0 }));

export const startHomeRefreshRound = () => useHomeRefreshStore.setState(({ round }) => ({ round: round + 1 }));

/** Mount once, on Home. */
export function useRefreshHomeOnAppOpen() {
  useEffect(() => {
    let wasInBackground = false;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") wasInBackground = true;
      if (state !== "active" || !wasInBackground) return;
      wasInBackground = false;
      startHomeRefreshRound();
    });
    return () => subscription.remove();
  }, []);
}
