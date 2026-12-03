export type SongLyrics = {
  songId: string;
  /** One entry per line; "" marks a stanza break. */
  lines: string[];
  snippet: string | null;
  /** Lyrics carry no timestamps, so lines cannot follow playback. */
  synced: false;
};

export type SongLyricsResponse = {
  data: SongLyrics;
  error: Record<string, never>;
  isSuccess: true;
};
