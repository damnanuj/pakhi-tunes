import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { NewRecentContext, RecentContext } from "../types/recents.types";

const STORAGE_KEY = "pakhi-recent-contexts";
// → Jump back in shows 6 at most: a 7th play pushes the oldest out
export const MAX_RECENT_CONTEXTS = 6;

/** What one sync sent to the server. */
export type SentRecents = { items: RecentContext[]; removed: string[] };

type RecentContextsState = {
  /** Newest first */
  contexts: RecentContext[];
  /** Account these tiles belong to; null = guest, on this phone only */
  ownerId: string | null;
  /** Keys played since the last sync */
  unsynced: string[];
  /** Keys removed since the last sync */
  removed: string[];
  /** → same album / playlist / song again moves to the front */
  record: (context: NewRecentContext) => void;
  remove: (key: string) => void;
  /** → signed in: guest tiles join the account, another account's tiles are dropped */
  claim: (userId: string) => void;
  /** → signed out: the account keeps its tiles, this phone forgets them */
  release: () => void;
  /** → the server's list, plus whatever changed here while the sync was running */
  applySync: (userId: string, sent: SentRecents, server: RecentContext[]) => void;
};

const EMPTY = { contexts: [], ownerId: null, unsynced: [], removed: [] };

const newestFirst = (contexts: RecentContext[]) =>
  [...contexts].sort((a, b) => b.playedAtMs - a.playedAtMs).slice(0, MAX_RECENT_CONTEXTS);

/**
 * "Jump back in": what was played recently (albums, playlists, artists, mixes,
 * genres, liked songs, single songs). Kept on the phone, so it is instant and
 * works offline; signed-in users also have it on the server (RecentsSyncProvider).
 */
export const useRecentContextsStore = create<RecentContextsState>()(
  persist(
    (set) => ({
      ...EMPTY,
      record: (context) =>
        set((state) => {
          const contexts = [
            { ...context, playedAtMs: Date.now() },
            ...state.contexts.filter((item) => item.key !== context.key),
          ].slice(0, MAX_RECENT_CONTEXTS);
          const kept = new Set(contexts.map((item) => item.key));
          return {
            contexts,
            unsynced: [...new Set([context.key, ...state.unsynced])].filter((key) => kept.has(key)),
            removed: state.removed.filter((key) => key !== context.key),
          };
        }),
      remove: (key) =>
        set((state) => ({
          contexts: state.contexts.filter((item) => item.key !== key),
          unsynced: state.unsynced.filter((item) => item !== key),
          removed: state.ownerId ? [...new Set([...state.removed, key])] : [],
        })),
      claim: (userId) =>
        set((state) => {
          if (state.ownerId === userId) return state;
          if (state.ownerId) return { ...EMPTY, ownerId: userId };
          return { ownerId: userId, unsynced: state.contexts.map((item) => item.key), removed: [] };
        }),
      release: () => set((state) => (state.ownerId ? EMPTY : state)),
      applySync: (userId, sent, server) =>
        set((state) => {
          if (state.ownerId !== userId) return state;
          const sentAt = new Map(sent.items.map((item) => [item.key, item.playedAtMs]));
          const pending = state.contexts.filter(
            (item) => state.unsynced.includes(item.key) && sentAt.get(item.key) !== item.playedAtMs
          );
          const removed = state.removed.filter((key) => !sent.removed.includes(key));
          const skip = new Set([...pending.map((item) => item.key), ...removed]);
          return {
            contexts: newestFirst([...pending, ...server.filter((item) => !skip.has(item.key))]),
            unsynced: pending.map((item) => item.key),
            removed,
          };
        }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ contexts, ownerId, unsynced, removed }) => ({ contexts, ownerId, unsynced, removed }),
    }
  )
);
