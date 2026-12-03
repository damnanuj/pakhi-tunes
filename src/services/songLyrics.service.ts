import axios from "axios";
import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import type { SongLyrics, SongLyricsResponse } from "src/types/lyrics.types";

/** Resolves to null when the song has no lyrics (404); other failures throw. */
export async function getSongLyrics(id: string): Promise<SongLyrics | null> {
  try {
    const { data } = await apiClient.get<SongLyricsResponse>(
      endpoints.songs.lyrics(id)
    );
    return data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}
