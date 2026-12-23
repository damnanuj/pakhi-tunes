import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { NewRecentContext, RecentContext } from "../types/recents.types";

const STORAGE_KEY = "pakhi-recent-contexts";
const MAX_CONTEXTS = 16;

type RecentContextsState = {
  /** Newest first */
  contexts: RecentContext[];
  /** → same album / playlist / song again moves to the front */
  record: (context: NewRecentContext) => void;
  remove: (key: string) => void;
  clearAll: () => void;
};

/**
 * "Jump back in": what was played recently on this device (albums, playlists,
 * artists, mixes, genres, liked songs, single songs). Local only: instant,
 * works offline and for guests.
 */
export const useRecentContextsStore = create<RecentContextsState>()(
  persist(
    (set) => ({
      contexts: [],
      record: (context) =>
        set((state) => ({
          contexts: [
            { ...context, playedAtMs: Date.now() },
            ...state.contexts.filter((item) => item.key !== context.key),
          ].slice(0, MAX_CONTEXTS),
        })),
      remove: (key) =>
        set((state) => ({ contexts: state.contexts.filter((item) => item.key !== key) })),
      clearAll: () => set({ contexts: [] }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ contexts: state.contexts }),
    }
  )
);
