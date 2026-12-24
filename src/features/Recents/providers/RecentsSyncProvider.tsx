import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { useAuthStore } from "src/features/auth/store/authStore";
import { syncRecents } from "../services/recents.service";
import { useRecentContextsStore } from "../store/recentContextsStore";

type RecentsSyncProviderProps = {
  children: React.ReactNode;
};

/**
 * Keeps "Jump back in" on the signed-in user's account: on app start and login,
 * after each new or removed tile, and when the app comes back to the front.
 * Guests stay on the phone only.
 */
export default function RecentsSyncProvider({ children }: RecentsSyncProviderProps) {
  const userId = useAuthStore((state) => (state.token ? (state.user?.id ?? null) : null));
  const [isReady, setIsReady] = useState(() => useRecentContextsStore.persist.hasHydrated());

  useEffect(() => {
    const stop = useRecentContextsStore.persist.onFinishHydration(() => setIsReady(true));
    // → it may have finished between the first render and this effect
    if (useRecentContextsStore.persist.hasHydrated()) setIsReady(true);
    return stop;
  }, []);

  useEffect(() => {
    if (!isReady) return;
    const { claim, release } = useRecentContextsStore.getState();
    if (!userId) {
      release();
      return;
    }

    claim(userId);
    void syncRecents();

    const stopStore = useRecentContextsStore.subscribe((state, previous) => {
      const hasNew = state.unsynced !== previous.unsynced && state.unsynced.length > 0;
      const hasRemoved = state.removed !== previous.removed && state.removed.length > 0;
      if (hasNew || hasRemoved) void syncRecents();
    });
    const appState = AppState.addEventListener("change", (status) => {
      if (status === "active") void syncRecents();
    });
    return () => {
      stopStore();
      appState.remove();
    };
  }, [isReady, userId]);

  return children;
}
