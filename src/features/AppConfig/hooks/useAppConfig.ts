import { useEffect } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "src/features/auth/hooks/useAuth";
import { getAppConfig } from "../services/appConfig.service";

/** Prefix of every app-config query; invalidating it refreshes all of them. */
export const APP_CONFIG_QUERY_KEY = ["app-config"] as const;

const APP_CONFIG_STALE_TIME_MS = 0;

/**
 * Keyed by viewer: the response carries per-user fields (recap availability,
 * admin preview), so switching accounts never reuses the previous answer.
 */
export function useAppConfig() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isHydrated } = useAuth();
  const viewer = isAuthenticated && user?.id ? user.id : "guest";

  useEffect(() => {
    const onAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === "active") {
        void queryClient.invalidateQueries({ queryKey: APP_CONFIG_QUERY_KEY });
      }
    };

    const subscription = AppState.addEventListener("change", onAppStateChange);
    return () => subscription.remove();
  }, [queryClient]);

  return useQuery({
    queryKey: [...APP_CONFIG_QUERY_KEY, viewer],
    queryFn: getAppConfig,
    // Wait for the saved session, so a signed-in launch makes one request, not guest + user.
    enabled: isHydrated,
    staleTime: APP_CONFIG_STALE_TIME_MS,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}
