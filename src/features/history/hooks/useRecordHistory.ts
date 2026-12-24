import { useCallback } from "react";
import { GUEST_HISTORY_LIMIT } from "src/features/auth/constants/guestLimits";
import { getAccountId } from "src/features/auth/store/authStore";
import { queryClient } from "src/utils/query/queryClient";
import { useLocalHistoryStore } from "../store/localHistoryStore";
import { upsertHistory } from "../services/history.service";
import type { HistorySongPayload } from "../types/history.types";
import { LOCAL_HISTORY_MAX } from "../types/history.types";
import {
  payloadToHistoryEntry,
  upsertHistoryInListCache,
} from "../utils/historyCacheUpdates";
import { HISTORY_QUERY_KEY } from "../queries/historyQuery";

/** Guests: saved on the phone. Accounts: on the server; the phone only keeps what could not be sent. */
export function recordPlayToHistory(payload: HistorySongPayload) {
  const accountId = getAccountId();
  if (!accountId) {
    useLocalHistoryStore.getState().recordPlay(payload, GUEST_HISTORY_LIMIT);
    return;
  }

  upsertHistoryInListCache(queryClient, payloadToHistoryEntry(payload));
  void upsertHistory(payload)
    .then((data) => {
      if (data.entry && getAccountId() === accountId) {
        upsertHistoryInListCache(queryClient, data.entry);
      }
    })
    .catch((error) => {
      console.warn("History upsert failed", error);
      if (getAccountId() !== accountId) return;
      // → offline: kept here until HistorySyncProvider can send it
      useLocalHistoryStore.getState().recordPlay(payload, LOCAL_HISTORY_MAX);
      void queryClient.invalidateQueries({ queryKey: HISTORY_QUERY_KEY });
    });
}

export function useRecordHistory() {
  const recordPlay = useCallback((payload: HistorySongPayload) => {
    recordPlayToHistory(payload);
  }, []);

  return { recordPlay };
}
