import type { ActiveTrack, RepeatMode } from "src/features/Player/types";
import type { ArtistSong, ArtistSongArtist } from "src/types/artistSongs.types";

export type SessionRole = "host" | "listener" | null;

export type SessionListener = {
  userId: string;
  name: string;
  avatar: string | null;
};

export type SessionQueueAddedBy = {
  userId: string;
  name: string;
  avatar: string | null;
};

export type SessionQueueTrack = {
  queueItemId: string;
  songId: string;
  encryptedId: string;
  title: string;
  artist: string;
  artworkUrl: string;
  durationSec: number;
  albumName: string;
  downloadUrl: { quality: string; url: string }[];
  addedBy: SessionQueueAddedBy;
  addedAt: string;
};

export type SessionQueueAddPayload = {
  songId: string;
  encryptedId?: string;
  title: string;
  artist: string;
  artworkUrl?: string;
  durationSec?: number;
  albumName?: string;
  downloadUrl?: { quality: string; url: string }[];
};

export type NearbySession = {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatar: string | null;
  trackId: string;
  trackTitle: string;
  trackArtist: string;
  trackArtwork: string;
  trackUri: string;
  trackDuration: number;
  playing: boolean;
  positionMs: number;
  /** Server time at which positionMs was true. */
  positionAt?: number | null;
  repeatMode?: RepeatMode;
  listenerCount: number;
  listeners?: SessionListener[];
  queue?: SessionQueueTrack[];
  visibility?: "nearby" | "private";
  roomCode?: string | null;
  hostConnected?: boolean;
  /** Time left before the room closes, while its host is away. */
  closesInMs?: number | null;
  distanceMeters?: number;
  updatedAt?: string;
};

export type ActiveSession = NearbySession;

/** A song as it travels between the host, the server and the listeners. */
export type RoomTrack = {
  trackId: string;
  trackTitle: string;
  trackArtist: string;
  trackArtwork: string;
  /** Stream link that works on every phone. */
  trackUri: string;
  trackDuration: number;
};

/** What the host's player is doing. */
export type RoomPlayback = RoomTrack & {
  positionMs: number;
  /** Server time at which positionMs was true. */
  at?: number;
  playing: boolean;
  repeatMode?: RepeatMode;
  /** The host is still loading this song; play follows. */
  loading?: boolean;
};

export type RoomPlace = { latitude: number; longitude: number };

/** Phone time from the time left. The server sends time left, because phone clocks can be wrong. */
export function closingTime(closesInMs?: number | null) {
  return closesInMs == null ? null : Date.now() + closesInMs;
}

export function sessionHasPlayableTrack(session: {
  trackId?: string | null;
  trackUri?: string | null;
}) {
  return Boolean(session.trackId?.trim() && session.trackUri?.trim());
}

export function sessionToActiveTrack(session: RoomTrack): ActiveTrack {
  return {
    id: session.trackId,
    uri: session.trackUri,
    title: session.trackTitle,
    artist: session.trackArtist,
    artworkUrl: session.trackArtwork,
    durationSec: Math.max(1, Math.round((session.trackDuration || 0) / 1000)),
  };
}

function stubArtist(name: string): ArtistSongArtist {
  return {
    id: "",
    name,
    role: "artist",
    image: [],
    type: "artist",
    url: "",
  };
}

export function artistSongToSessionQueuePayload(
  song: ArtistSong
): SessionQueueAddPayload {
  return {
    songId: song.id,
    encryptedId: song.encrypted_id ?? "",
    title: song.name,
    artist: song.artists.primary.map((a) => a.name).join(", "),
    artworkUrl: song.image?.[0]?.url ?? "",
    durationSec: Math.max(0, Number(song.duration) || 0),
    albumName: song.album?.name ?? "",
    downloadUrl: Array.isArray(song.downloadUrl)
      ? song.downloadUrl.map((entry) => ({
          quality: entry.quality,
          url: entry.url,
        }))
      : [],
  };
}

export function sessionQueueTrackToArtistSong(
  item: SessionQueueAddPayload
): ArtistSong {
  const artist = stubArtist(item.artist);
  return {
    id: item.songId,
    encrypted_id: item.encryptedId || "",
    name: item.title,
    type: "song",
    year: "",
    releaseDate: "",
    duration: item.durationSec || 0,
    label: "",
    explicitContent: false,
    playCount: 0,
    language: "",
    lyricsId: null,
    lyrics: null,
    url: "",
    copyright: "",
    album: { id: "", name: item.albumName || "", url: "" },
    artists: {
      primary: [artist],
      featured: [],
      all: [artist],
    },
    image: item.artworkUrl
      ? [{ quality: "150x150", url: item.artworkUrl }]
      : [],
    downloadUrl: item.downloadUrl ?? [],
  };
}

/** The song a room is on, for the host to play again. */
export function roomTrackToArtistSong(track: RoomTrack): ArtistSong {
  return sessionQueueTrackToArtistSong({
    songId: track.trackId,
    title: track.trackTitle,
    artist: track.trackArtist,
    artworkUrl: track.trackArtwork,
    durationSec: Math.round(track.trackDuration / 1000),
    downloadUrl: [{ quality: "320kbps", url: track.trackUri }],
  });
}
