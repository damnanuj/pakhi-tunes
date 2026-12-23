import type { ArtistSong, ArtistSongImage } from "src/types/artistSongs.types";

/** Today's 20-song mix → personal, or the listener's language mix as a fallback. */
export type DailyMix = {
  id: string;
  title: string;
  subtitle: string;
  image: ArtistSongImage[];
  dayKey: string;
  languages: string[];
  isPersonal: boolean;
  songs: ArtistSong[];
};

export type DailyMixResponse = {
  data: DailyMix;
  error: Record<string, unknown>;
  isSuccess: boolean;
};
