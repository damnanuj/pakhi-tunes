import type { ArtistSong } from "src/types/artistSongs.types";

/** What a "Jump back in" tile opens. */
export type RecentContextKind =
  | "album"
  | "playlist"
  | "userPlaylist"
  | "artist"
  | "mix"
  | "genre"
  | "favorites"
  | "song";

export type RecentContext = {
  /** "album:123", "song:abc"… one tile per key */
  key: string;
  kind: RecentContextKind;
  /** album / playlist / artist id, genre slug, mix key (mix-1…), song id */
  id: string;
  name: string;
  subtitle: string;
  /** Up to 4 cover urls: 1 = single cover, 4 = collage */
  images: string[];
  /** Only for kind "song": a light stub the player can start from */
  song?: ArtistSong;
  playedAtMs: number;
};

export type NewRecentContext = Omit<RecentContext, "playedAtMs">;

/** A tile as the server stores it: the song is a few plain fields. */
export type RecentContextWire = Omit<RecentContext, "song"> & {
  song?: {
    songId: string;
    encryptedId: string;
    title: string;
    artist: string;
    artworkUrl: string;
    albumId: string;
    albumName: string;
    durationSec: number;
    language: string;
  };
};

export type RecentsSyncResponse = {
  data: { results: RecentContextWire[] };
  error: Record<string, unknown>;
  isSuccess: boolean;
};
