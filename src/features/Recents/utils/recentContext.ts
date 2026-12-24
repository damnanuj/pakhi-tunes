import type { ArtistSong } from "src/types/artistSongs.types";
import type { ActiveTrack, QueueSource } from "src/features/Player/types";
import { activeTrackToHistoryPayload } from "src/features/history/types/history.types";
import { historyToQueueStub } from "src/features/history/utils/historyToQueueStub";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import type { NewRecentContext } from "../types/recents.types";

const COLLAGE_SIZE = 4;
// → user playlists are Mongo ids; catalog playlists are numeric
const USER_PLAYLIST_ID = /^[a-f0-9]{24}$/i;

/** → first 4 different covers of the queue (a collage needs 4) */
function queueCovers(queue: ArtistSong[], track: ActiveTrack): string[] {
  const covers = [
    ...new Set(queue.map((song) => getSongCoverUrl(song.image, "150x150")).filter(Boolean)),
  ];
  if (covers.length >= COLLAGE_SIZE) return covers.slice(0, COLLAGE_SIZE);
  return track.artworkUrl ? [track.artworkUrl] : covers.slice(0, 1);
}

/** → mix source ids are "<doc>:<mix-1>:<builtAt>"; the tile keeps the stable mix key */
const mixKeyOf = (sourceId: string) => sourceId.split(":")[1] ?? sourceId;

/**
 * → the tile key of what is playing now; same key = same tile.
 * Sources without their own page (search, radio, new releases, history) are the song itself.
 */
export function recentContextKey(source: QueueSource | null, trackId: string | undefined): string | null {
  switch (source?.type) {
    case "album":
    case "artist":
      return `${source.type}:${source.id}`;
    case "playlist":
      return `playlist:${source.id}`;
    case "mix":
      return `mix:${mixKeyOf(source.id)}`;
    case "genre":
      return `genre:${source.slug}`;
    case "favorites":
      return "favorites";
    default:
      return trackId ? `song:${trackId}` : null;
  }
}

/** → the artist's own picture when the playing song carries it */
function artistImage(song: ArtistSong | undefined, artistId: string): string {
  const artist = song?.artists?.primary?.find((item) => item.id === artistId);
  return artist ? getSongCoverUrl(artist.image ?? [], "150x150") : "";
}

/**
 * What a play adds to "Jump back in": the queue it came from, or the song alone.
 * Built when the play starts; saved once it was listened to for 30s.
 */
export function recentContextFromPlay(
  source: QueueSource | null,
  queue: ArtistSong[],
  track: ActiveTrack,
  playingSong?: ArtistSong
): NewRecentContext | null {
  const key = recentContextKey(source, track.id);
  if (!key) return null;
  const covers = queueCovers(queue, track);

  switch (source?.type) {
    case "album":
      return {
        key,
        kind: "album",
        id: source.id,
        name: source.name || track.albumName || track.title,
        subtitle: track.artist,
        images: track.artworkUrl ? [track.artworkUrl] : covers,
      };
    case "artist": {
      const picture = artistImage(playingSong, source.id) || track.artworkUrl;
      return { key, kind: "artist", id: source.id, name: source.name, subtitle: "Artist", images: picture ? [picture] : [] };
    }
    case "playlist":
      return {
        key,
        kind: USER_PLAYLIST_ID.test(source.id) ? "userPlaylist" : "playlist",
        id: source.id,
        name: source.name || "Playlist",
        subtitle: "Playlist",
        images: covers,
      };
    case "mix":
      return { key, kind: "mix", id: mixKeyOf(source.id), name: source.name || "Daily Mix", subtitle: "Made for you", images: covers };
    case "genre":
      return { key, kind: "genre", id: source.slug, name: source.name, subtitle: "Genre", images: covers };
    case "favorites":
      return { key, kind: "favorites", id: "favorites", name: "Liked songs", subtitle: "Your favourites", images: covers };
    default:
      return {
        key,
        kind: "song",
        id: track.id,
        name: track.title,
        subtitle: track.artist,
        images: track.artworkUrl ? [track.artworkUrl] : [],
        song: historyToQueueStub({ ...activeTrackToHistoryPayload(track), playedAtMs: Date.now() }),
      };
  }
}
