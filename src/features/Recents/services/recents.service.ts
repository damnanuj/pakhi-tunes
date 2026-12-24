import { historyToQueueStub } from "src/features/history/utils/historyToQueueStub";
import type { ArtistSong } from "src/types/artistSongs.types";
import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import { useRecentContextsStore } from "../store/recentContextsStore";
import type { RecentContext, RecentContextWire, RecentsSyncResponse } from "../types/recents.types";

/** → song tiles travel as a few plain fields, not the whole player stub */
function songToWire(song: ArtistSong): RecentContextWire["song"] {
  return {
    songId: String(song.id),
    encryptedId: song.encrypted_id ?? "",
    title: song.name,
    artist: song.artists?.primary?.[0]?.name ?? "",
    artworkUrl: song.image?.[0]?.url ?? "",
    albumId: song.album?.id ?? "",
    albumName: song.album?.name ?? "",
    durationSec: song.duration ?? 0,
    language: song.language ?? "",
  };
}

const toWire = ({ song, ...item }: RecentContext): RecentContextWire => ({
  ...item,
  id: String(item.id),
  ...(song ? { song: songToWire(song) } : {}),
});

const fromWire = ({ song, ...item }: RecentContextWire): RecentContext => ({
  ...item,
  ...(song ? { song: historyToQueueStub({ ...song, playedAtMs: item.playedAtMs }) } : {}),
});

async function syncOnce() {
  const { ownerId, contexts, unsynced, removed } = useRecentContextsStore.getState();
  if (!ownerId) return;
  const sent = { items: contexts.filter((item) => unsynced.includes(item.key)), removed };
  const { data } = await apiClient.post<RecentsSyncResponse>(endpoints.recents.sync, {
    items: sent.items.map(toWire),
    removed: sent.removed,
  });
  useRecentContextsStore.getState().applySync(ownerId, sent, data.data.results.map(fromWire));
}

let running = false;
let runAgain = false;

/**
 * Sends what changed on this phone and takes over the account's list.
 * One at a time. A failed sync keeps the changes for the next one.
 */
export async function syncRecents() {
  if (running) {
    runAgain = true;
    return;
  }
  running = true;
  do {
    runAgain = false;
    try {
      await syncOnce();
    } catch (error) {
      console.warn("Jump back in sync failed", error);
    }
    // → asked for again meanwhile (new tile, other account): runs even if this one failed
  } while (runAgain);
  running = false;
}
