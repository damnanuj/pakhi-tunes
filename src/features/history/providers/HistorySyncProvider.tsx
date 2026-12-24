import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "src/features/auth/hooks/useAuth";
import { useAuthStore } from "src/features/auth/store/authStore";
import { HISTORY_QUERY_KEY } from "../queries/historyQuery";
import { syncLocalHistoryToServer } from "../services/syncLocalHistory.service";

type HistorySyncProviderProps = {
  children: React.ReactNode;
};

/**
 * Moves history saved on the phone into the account: guest plays at login, and
 * plays that could not be sent (offline) the next time the app starts.
 */
export default function HistorySyncProvider({
  children,
}: HistorySyncProviderProps) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const isHydrated = useAuthStore((state) => state.isHydrated);

  useEffect(() => {
    if (!isHydrated || !isAuthenticated) return;

    void syncLocalHistoryToServer()
      .then(({ merged }) => {
        if (merged > 0) void queryClient.invalidateQueries({ queryKey: HISTORY_QUERY_KEY });
      })
      .catch((error) => {
        console.warn("History sync failed", error);
      });
  }, [isAuthenticated, isHydrated, queryClient]);

  return children;
}
