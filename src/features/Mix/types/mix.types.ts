import type { ArtistSong, ArtistSongImage } from "src/types/artistSongs.types";

/** One Daily Mix (~20 songs). `id` changes on every rebuild; `key` (mix-1…3) stays. */
export type Mix = {
  id: string;
  key: string;
  title: string;
  subtitle: string;
  image: ArtistSongImage[];
  languages: string[];
  songs: ArtistSong[];
};

/** The listener's mixes → locked until a song was listened to for 30s. */
export type MixList = {
  isLocked: boolean;
  builtAt: string | null;
  mixes: Mix[];
};

export type MixListResponse = {
  data: MixList;
  error: Record<string, unknown>;
  isSuccess: boolean;
};
