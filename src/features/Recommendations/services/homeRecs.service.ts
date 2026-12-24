import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import type {
  BecauseYouListened,
  BecauseYouListenedResponse,
  NewFromArtists,
  NewFromArtistsResponse,
  TrendingPlaylists,
  TrendingPlaylistsResponse,
  TrendingSongs,
  TrendingSongsResponse,
} from "../types/homeRecs.types";

export const HOME_ROW_LIMIT = 12;
/** → See all: every trending playlist of the listener's languages (~50 each) */
export const TRENDING_PLAYLISTS_ALL_LIMIT = 200;
/** → Home shows 10, the other 10 keep the queue going */
export const TRENDING_SONGS_ROW_LIMIT = 20;
/** → See all: one whole chart */
export const TRENDING_SONGS_ALL_LIMIT = 50;

/** → songs around the listener's latest real listen (never Daily Mix songs) */
export async function getBecauseYouListened(): Promise<BecauseYouListened> {
  const { data } = await apiClient.get<BecauseYouListenedResponse>(
    endpoints.recommendations.becauseYouListened,
    { params: { limit: HOME_ROW_LIMIT } }
  );
  return data?.data ?? { seed: null, results: [] };
}

/** → the last 60 days of releases by the listener's artists */
export async function getNewFromArtists(): Promise<NewFromArtists> {
  const { data } = await apiClient.get<NewFromArtistsResponse>(
    endpoints.recommendations.newFromArtists,
    { params: { limit: HOME_ROW_LIMIT } }
  );
  return data?.data ?? { results: [] };
}

/**
 * → trending playlists blended from the listener's languages (always a mix);
 * with `language`, that one language only
 */
export async function getTrendingPlaylists(
  limit = HOME_ROW_LIMIT,
  language?: string
): Promise<TrendingPlaylists> {
  const { data } = await apiClient.get<TrendingPlaylistsResponse>(
    endpoints.recommendations.trendingPlaylists,
    { params: language ? { limit, language } : { limit } }
  );
  return data?.data ?? { languages: [], results: [] };
}

/**
 * → trending songs from the charts of the listener's languages, blended;
 * with `language`, that language's own chart
 */
export async function getTrendingSongs(limit: number, language?: string): Promise<TrendingSongs> {
  const { data } = await apiClient.get<TrendingSongsResponse>(endpoints.recommendations.trendingSongs, {
    params: language ? { limit, language } : { limit },
  });
  return data?.data ?? { languages: [], results: [] };
}
