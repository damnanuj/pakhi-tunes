import type { ArtistSong } from "src/types/artistSongs.types";
import type { ActiveTrack, TasteArtistRef } from "src/features/Player/types";

/** Extra song fields the server uses to learn the listener's taste. */
export type TasteSongFields = {
  language?: string;
  artists?: TasteArtistRef[];
  albumId?: string;
  albumName?: string;
};

// → primary artists only, they define the song's sound
export function artistRefsFromSong(song: ArtistSong): TasteArtistRef[] {
  return (song.artists?.primary ?? [])
    .filter((a) => a?.id)
    .slice(0, 4)
    .map((a) => ({ id: a.id, name: a.name }));
}

export function tasteFieldsFromSong(song: ArtistSong): TasteSongFields {
  return {
    language: song.language || undefined,
    artists: artistRefsFromSong(song),
    albumId: song.album?.id || undefined,
    albumName: song.album?.name || undefined,
  };
}

export function tasteFieldsFromTrack(track: ActiveTrack): TasteSongFields {
  return {
    language: track.language,
    artists: track.artistRefs,
    albumId: track.albumId,
    albumName: track.albumName,
  };
}
