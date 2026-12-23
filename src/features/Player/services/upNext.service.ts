import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import { getAllSongSuggestions } from "src/services";
import type { ArtistSong } from "src/types/artistSongs.types";

type UpNextResponse = {
  data: { seedSongId: string; results: ArtistSong[] };
  error: Record<string, unknown>;
  isSuccess: boolean;
};

/** Ids sent as "already queued" → keep the URL short. */
const MAX_EXCLUDE = 150;

/** Personalised songs to play after `seedSongId`, skipping `exclude`. */
export async function getUpNextSongs(
  seedSongId: string,
  exclude: string[] = [],
  limit = 20
): Promise<ArtistSong[]> {
  const { data } = await apiClient.get<UpNextResponse>(endpoints.recommendations.upNext, {
    params: {
      seedSongId,
      limit,
      exclude: exclude.slice(-MAX_EXCLUDE).join(",") || undefined,
    },
  });
  return Array.isArray(data?.data?.results) ? data.data.results : [];
}

/**
 * First queue after a single song. Falls back to plain radio when the
 * personal endpoint fails or is empty (old server, upstream hiccup).
 */
export async function getFirstUpNext(seedSongId: string): Promise<ArtistSong[]> {
  try {
    const songs = await getUpNextSongs(seedSongId, [], 30);
    if (songs.length) return songs;
  } catch {
    // → fall through to radio
  }
  return getAllSongSuggestions(seedSongId);
}
