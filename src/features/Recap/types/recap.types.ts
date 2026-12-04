/** One user's recap, as returned by GET /recap/:year. */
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
  /** Catalog artist id when the name matched one; null otherwise. */
  artistId: string | null;
  /** Artist photo; null falls back to a letter avatar. */
  imageUrl: string | null;
};

export type RecapLanguage = {
  name: string;
  songs: number;
};

export type RecapData = {
  year: number;
  firstName: string;
  /** False under 30 minutes: show the short "you just got here" recap. */
  hasEnoughData: boolean;
  totalMinutes: number;
  firstSong: (RecapSong & { firstPlayedAt: string }) | null;
  /** Up to 3, highest first. */
  topArtists: RecapArtist[];
  /** Up to 5, highest first. */
  topSongs: (RecapSong & { minutes: number; playCount: number })[];
  mostReplayed: (RecapSong & { playCount: number }) | null;
  uniqueSongs: number;
  uniqueArtists: number;
  /** Highest first. */
  languages: RecapLanguage[];
};

export type RecapResponse = {
  data: RecapData;
  error: Record<string, unknown>;
  isSuccess: boolean;
};

export type RecapViewedResponse = {
  data: { viewed: boolean };
  error: Record<string, unknown>;
  isSuccess: boolean;
};
