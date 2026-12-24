import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import type {
  SaveTastePayload,
  TasteAlbumsResponse,
  TasteArtistsResponse,
  TasteLanguage,
  TasteLanguagesResponse,
  TasteOption,
  TastePlaylistsResponse,
  TasteSummary,
  TasteSummaryResponse,
} from "../types/taste.types";

/** Max artists the server returns in one call. */
export const TASTE_ARTISTS_LIMIT = 60;

const joinIds = (ids: string[]) => ids.join(",");

export async function getTasteLanguages(): Promise<TasteLanguage[]> {
  const { data } = await apiClient.get<TasteLanguagesResponse>(endpoints.taste.languages);
  return data.data.results;
}

export async function getTasteArtists(languages: string[]): Promise<TasteOption[]> {
  const { data } = await apiClient.get<TasteArtistsResponse>(endpoints.taste.artists, {
    params: { languages: joinIds(languages), limit: TASTE_ARTISTS_LIMIT, offset: 0 },
  });
  return data.data.results;
}

export async function getTasteAlbums(
  artistIds: string[],
  languages: string[]
): Promise<TasteOption[]> {
  const { data } = await apiClient.get<TasteAlbumsResponse>(endpoints.taste.albums, {
    params: { artistIds: joinIds(artistIds), languages: joinIds(languages) },
  });
  return data.data.results;
}

export async function getTastePlaylists(artistIds: string[], languages: string[]) {
  const { data } = await apiClient.get<TastePlaylistsResponse>(endpoints.taste.playlists, {
    params: { artistIds: joinIds(artistIds), languages: joinIds(languages) },
  });
  return { playlists: data.data.results, genres: data.data.genres };
}

export async function getMyTaste(): Promise<TasteSummary> {
  const { data } = await apiClient.get<TasteSummaryResponse>(endpoints.taste.me);
  return data.data;
}

export async function saveMyTaste(payload: SaveTastePayload): Promise<TasteSummary> {
  const { data } = await apiClient.put<TasteSummaryResponse>(endpoints.taste.me, payload);
  return data.data;
}
