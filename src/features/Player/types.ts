export type ActiveTrack = {
  id: string;
  encryptedId?: string;
  uri: string;
  title: string;
  /** Primary artists, comma-separated */
  artist: string;
  artworkUrl: string;
  /** Seconds from API (fallback if AV duration unknown) */
  durationSec: number;
  albumName?: string;
  label?: string;
  /** false = no lyrics; undefined = unknown, so lyrics stay openable. */
  hasLyrics?: boolean;
  /** Taste signals → only known when the track came from a full catalog song. */
  language?: string;
  artistRefs?: TasteArtistRef[];
  albumId?: string;
};

export type TasteArtistRef = { id: string; name: string };

export type NewReleasesQueueScope = "explore" | "home" | "all";

export type QueueSource =
  | { type: "album"; id: string; name: string }
  | { type: "newReleases"; scope: NewReleasesQueueScope; language?: string }
  | { type: "artist"; id: string; name: string }
  | { type: "genre"; slug: string; name: string }
  | { type: "favorites"; name: string }
  | { type: "history"; name: string }
  | { type: "playlist"; id: string; name: string }
  | { type: "search" }
  | { type: "recommendations"; seedSongId: string; name?: string }
  | { type: "mix"; id: string; name: string }
  /** `list`: "home" (the Home row) or a See all tab ("all", "punjabi") */
  | { type: "trending"; list: string };

export type RepeatMode = "off" | "one" | "all";
