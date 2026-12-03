/**
 * Shape of one user's recap. The future GET /recap/:year response will
 * return exactly this, so slides can be wired by passing fields straight in.
 */
export type RecapSong = {
  songId: string;
  title: string;
  artist: string;
  /** Empty string when unknown; slides fall back to a letter tile. */
  artworkUrl: string;
};

export type RecapArtist = {
  name: string;
  minutes: number;
  /** Not stored today; slides fall back to a letter avatar. */
  imageUrl?: string;
};

export type RecapLanguage = {
  name: string;
  songs: number;
};

export type RecapData = {
  year: number;
  firstName: string;
  totalMinutes: number;
  firstSong: RecapSong & { firstPlayedAt: string };
  /** Up to 3, highest first. */
  topArtists: RecapArtist[];
  /** Up to 5, highest first. */
  topSongs: (RecapSong & { minutes: number; playCount: number })[];
  mostReplayed: RecapSong & { playCount: number };
  uniqueSongs: number;
  uniqueArtists: number;
  /** Highest first. */
  languages: RecapLanguage[];
};
