import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { UseQueryResult } from "@tanstack/react-query";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useTasteListener } from "src/features/Taste/store/tasteStore";

/** Personal rows that stay hidden for listeners who have nothing in them yet. */
type PersonalRow = "mixes" | "because" | "newFromArtists";

type HomeRowsState = {
  /** Rows that had content last time, per listener ("user:<id>" / "guest") */
  rowsFor: Record<string, PersonalRow[]>;
  setRow: (listener: string, row: PersonalRow, hasContent: boolean) => void;
};

const useHomeRowsStore = create<HomeRowsState>()(
  persist(
    (set, get) => ({
      rowsFor: {},
      setRow: (listener, row, hasContent) => {
        const { rowsFor } = get();
        const rows = rowsFor[listener] ?? [];
        // → nothing changed: skip the write to the phone's storage
        if (rows.includes(row) === hasContent) return;
        const next = hasContent ? [...rows, row] : rows.filter((item) => item !== row);
        set({ rowsFor: { ...rowsFor, [listener]: next } });
      },
    }),
    { name: "pakhi-home-rows", storage: createJSONStorage(() => AsyncStorage) }
  )
);

/** → the account left this phone */
export function forgetHomeRows(listener: string) {
  const { [listener]: _forgotten, ...rowsFor } = useHomeRowsStore.getState().rowsFor;
  useHomeRowsStore.setState({ rowsFor });
}

type RowQuery = Pick<UseQueryResult, "isPending" | "isSuccess" | "fetchStatus">;

/**
 * → true while a personal row loads AND it had content last time.
 * So a new listener never sees a skeleton for a row that turns out empty.
 */
export function useShowRowSkeleton(row: PersonalRow, query: RowQuery, hasContent: boolean) {
  const listener = useTasteListener();
  const setRow = useHomeRowsStore((state) => state.setRow);
  const hadContent = useHomeRowsStore((state) => state.rowsFor[listener]?.includes(row) ?? false);
  const { isPending, isSuccess, fetchStatus } = query;

  useEffect(() => {
    if (isSuccess) setRow(listener, row, hasContent);
  }, [hasContent, isSuccess, listener, row, setRow]);

  return hadContent && isPending && fetchStatus !== "paused";
}
