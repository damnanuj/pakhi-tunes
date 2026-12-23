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
