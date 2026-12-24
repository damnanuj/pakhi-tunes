import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTasteListener } from "src/features/Taste/store/tasteStore";

const GUEST = "guest";
/** → everything on Home that depends on who is listening */
const PERSONAL_QUERY_KEYS = [["taste", "me"], ["mixes"], ["homeRecs"], ["recommendations"]];

/**
 * At login the server mixes what was played as a guest into the account.
 * → the account's saved Home is older than that, so it is fetched again
 * → the guest's saved Home is dropped: the next guest starts fresh
 * Opening the app while already signed in changes nothing.
 */
export function useRefreshHomeOnLogin(isHydrated: boolean) {
  const queryClient = useQueryClient();
  const listener = useTasteListener();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    if (!isHydrated) return;
    const before = previous.current;
    previous.current = listener;
    if (before === null || before === listener || listener === GUEST) return;

    for (const queryKey of PERSONAL_QUERY_KEYS) {
      queryClient.removeQueries({
        queryKey,
        type: "inactive",
        predicate: (query) => query.queryKey.includes(GUEST),
      });
      // → a request that Home already started after the login is kept, not sent twice
      void queryClient.invalidateQueries({ queryKey }, { cancelRefetch: false });
    }
  }, [isHydrated, listener, queryClient]);
}
