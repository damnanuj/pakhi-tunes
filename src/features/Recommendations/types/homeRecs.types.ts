import type { ArtistSong, ArtistSongImage } from "src/types/artistSongs.types";

type ApiResponse<T> = {
  data: T;
  error: Record<string, unknown>;
  isSuccess: boolean;
};

/** A song in "Because you listened to", with why it was picked ("Fans also play"). */
export type BecauseSong = ArtistSong & { reason: string };

/** The song the row is built around (the latest real listen). */
export type BecauseSeed = {
  id: string;
  name: string;
  artist: string;
  image: string;
};

/** → seed null = nothing listened to yet, the row stays hidden */
export type BecauseYouListened = {
  seed: BecauseSeed | null;
  results: BecauseSong[];
};

export type BecauseYouListenedResponse = ApiResponse<BecauseYouListened>;

export type NewReleaseArtist = {
  id: string;
  name: string;
  image: ArtistSongImage[];
};

/** One card of "New from your artists": a song or single plays, an album opens. */
export type NewRelease = {
  type: "song" | "album";
  kind: "song" | "single" | "album";
  id: string;
  name: string;
  image: ArtistSongImage[];
  /** ISO date, or null when only the year is known */
  releaseDate: string | null;
  year: string | null;
  artist: NewReleaseArtist;
  /** Songs and singles only */
  song?: ArtistSong;
  /** Albums only */
  songCount?: number;
};

export type NewFromArtists = { results: NewRelease[] };

export type NewFromArtistsResponse = ApiResponse<NewFromArtists>;

/** One card of "Trending playlists": opens the catalog playlist page. */
export type TrendingPlaylist = {
  id: string;
  name: string;
  image: ArtistSongImage[];
  songCount: number;
  followerCount: number;
  /** The language list it came from ("punjabi") */
  language: string;
};

export type TrendingPlaylists = {
  /** The listener's languages behind the blend (or the one asked for) */
  languages: string[];
  /** Every language the source has trending playlists for */
  supportedLanguages?: string[];
  results: TrendingPlaylist[];
};

export type TrendingPlaylistsResponse = ApiResponse<TrendingPlaylists>;

/** Trending songs in rank order: the first result is number 1. */
export type TrendingSongs = {
  /** The listener's languages behind the blend (or the one asked for) */
  languages: string[];
  supportedLanguages?: string[];
  results: ArtistSong[];
};

export type TrendingSongsResponse = ApiResponse<TrendingSongs>;
