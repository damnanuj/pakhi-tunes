import type { ArtistSongImage } from "src/types/artistSongs.types";
import type { Pagination } from "src/types/pagination.types";

type ApiResponse<T> = {
  data: T;
  error: Record<string, unknown>;
  isSuccess: boolean;
};

export type TasteLanguage = { slug: string; name: string };

/** One card in the artist / album / playlist / mood grids. */
export type TasteOption = {
  id: string;
  name: string;
  subtitle?: string;
  type?: "artist" | "album" | "playlist" | "genre";
  language?: string | null;
  image: ArtistSongImage[];
};

/** What gets saved for a picked card → just enough to show it again. */
export type TastePick = { id: string; name: string; image: string };

export type TastePicks = {
  languages: string[];
  artists: TastePick[];
  albums: TastePick[];
  playlists: TastePick[];
  genres: string[];
};

export type TasteScoreRow = { id: string; name: string; score: number };

export type TasteSummary = {
  picks: TastePicks;
  isCompleted: boolean;
  completedAt: string | null;
  skippedAt: string | null;
  top: {
    languages: TasteScoreRow[];
    artists: TasteScoreRow[];
    genres: TasteScoreRow[];
  };
  /** Languages that drive Home, first one leads (DNA picks, else listening, else Hindi). */
  homeLanguages?: string[];
  /** true → nothing picked or learned yet, Home stays the default. */
  isDefaultLanguages?: boolean;
};

export type SaveTastePayload = Partial<TastePicks> & {
  status?: "completed" | "skipped";
};

export type TasteLanguagesResponse = ApiResponse<{ results: TasteLanguage[] }>;
export type TasteArtistsResponse = ApiResponse<Pagination & { results: TasteOption[] }>;
export type TasteAlbumsResponse = ApiResponse<{ results: TasteOption[] }>;
export type TastePlaylistsResponse = ApiResponse<{
  results: TasteOption[];
  genres: TasteOption[];
}>;
export type TasteSummaryResponse = ApiResponse<TasteSummary>;
