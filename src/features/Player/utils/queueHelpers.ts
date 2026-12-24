import type { ArtistSong } from "src/types/artistSongs.types";
import type { ActiveTrack, QueueSource, RepeatMode } from "../types";

export const SEARCH_QUEUE_SOURCE: QueueSource = { type: "search" };

export function findSongIndex(songs: ArtistSong[], songId: string): number {
  return songs.findIndex((s) => s.id === songId);
}

export function isSongInQueue(queue: ArtistSong[], songId: string): boolean {
  return queue.some((s) => s.id === songId);
}

export function isSongImmediatelyNext(
  queue: ArtistSong[],
  queueIndex: number,
  songId: string
): boolean {
  const nextIndex = queueIndex + 1;
  if (nextIndex < 0 || nextIndex >= queue.length) return false;
  return queue[nextIndex]?.id === songId;
}

export function sourcesMatch(
  a: QueueSource | null,
  b: QueueSource | null
): boolean {
  if (!a || !b) return false;
  if (a.type !== b.type) return false;
  if (a.type === "newReleases" && b.type === "newReleases") {
    // → same list only when scope and language match (Home / Explore carry their language set)
    return a.scope === b.scope && (a.language ?? "") === (b.language ?? "");
  }
  if (a.type === "album" && b.type === "album") return a.id === b.id;
  if (a.type === "artist" && b.type === "artist") return a.id === b.id;
  if (a.type === "genre" && b.type === "genre") return a.slug === b.slug;
  if (a.type === "favorites" && b.type === "favorites") return true;
  if (a.type === "history" && b.type === "history") return true;
  if (a.type === "playlist" && b.type === "playlist") return a.id === b.id;
  if (a.type === "search" && b.type === "search") return true;
  if (a.type === "recommendations" && b.type === "recommendations") {
    return a.seedSongId === b.seedSongId;
  }
  if (a.type === "mix" && b.type === "mix") return a.id === b.id;
  if (a.type === "trending" && b.type === "trending") return a.list === b.list;
  return false;
}

export function sourceSupportsQueuePagination(
  source: QueueSource | null
): boolean {
  return (
    source?.type === "artist" ||
    source?.type === "album" ||
    source?.type === "genre"
  );
}

export function getQueueSourceLabel(source: QueueSource | null): string {
  if (!source) return "Your library";
  switch (source.type) {
    case "album":
      return source.name;
    case "artist":
      return source.name;
    case "genre":
      return source.name;
    case "newReleases":
      return "New Releases";
    case "favorites":
      return source.name || "Favourites";
    case "history":
      return source.name || "Listening history";
    case "playlist":
      return source.name || "Playlist";
    case "search":
      return "";
    case "recommendations":
      // → Home "Because you listened to X" names its queue; plain radio doesn't
      return source.name || "Radio";
    case "mix":
      return source.name || "Daily Mix";
    case "trending":
      return "Trending songs";
    default:
      return "Your library";
  }
}

export function shouldShowQueueSourceLabel(source: QueueSource | null): boolean {
  return source?.type !== "search";
}

/** Sources that already own a multi-song queue and must not be replaced by radio. */
export function isCuratedMultiSongSource(source: QueueSource | null): boolean {
  if (!source) return false;
  return (
    source.type === "album" ||
    source.type === "artist" ||
    source.type === "genre" ||
    source.type === "playlist" ||
    source.type === "favorites" ||
    source.type === "history" ||
    source.type === "newReleases" ||
    source.type === "mix" ||
    source.type === "trending"
  );
}

export function shouldAutoRecommendForQueue(state: {
  queue: ArtistSong[];
  queueSource: QueueSource | null;
}): boolean {
  const { queue, queueSource } = state;

  if (isCuratedMultiSongSource(queueSource) && queue.length > 1) {
    return false;
  }

  if (queue.length <= 1) return true;
  if (queueSource?.type === "search") return true;
  return false;
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Drop later duplicates (same song id) while preserving first-seen order. */
export function dedupeSongsById(songs: ArtistSong[]): ArtistSong[] {
  const seen = new Set<string>();
  const out: ArtistSong[] = [];
  for (const song of songs) {
    if (!song?.id || seen.has(song.id)) continue;
    seen.add(song.id);
    out.push(song);
  }
  return out;
}

/** True when both lists hold the same song objects in the same order. */
export function isSameSongList(a: ArtistSong[], b: ArtistSong[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Shuffle only the songs after `currentIndex`. History (already played) and the
 * current song keep their positions, so played songs never come back up next.
 */
export function shuffleUpcoming(
  songs: ArtistSong[],
  currentIndex: number
): ArtistSong[] {
  if (currentIndex < 0 || currentIndex >= songs.length) return [...songs];
  return [
    ...songs.slice(0, currentIndex + 1),
    ...shuffleArray(songs.slice(currentIndex + 1)),
  ];
}

/**
 * Undo shuffle: history + current stay as they are, upcoming goes back to the
 * original order (minus anything already played). Songs added while shuffled
 * that aren't in the original list keep their spot right after the current one.
 */
export function restoreUpcomingOrder(
  queue: ArtistSong[],
  currentIndex: number,
  originalQueue: ArtistSong[]
): ArtistSong[] {
  if (currentIndex < 0 || currentIndex >= queue.length) return [...queue];
  const head = queue.slice(0, currentIndex + 1);
  const upcoming = queue.slice(currentIndex + 1);
  const upcomingIds = new Set(upcoming.map((s) => s.id));
  const originalIds = new Set(originalQueue.map((s) => s.id));

  const addedWhileShuffled = upcoming.filter((s) => !originalIds.has(s.id));
  const restored = originalQueue.filter((s) => upcomingIds.has(s.id));
  return dedupeSongsById([...head, ...addedWhileShuffled, ...restored]);
}

/** Shuffle all songs except the one at `keepIndex`, which stays at position 0. */
export function shuffleQueueKeepingCurrent(
  songs: ArtistSong[],
  keepIndex: number
): ArtistSong[] {
  if (songs.length <= 1) return [...songs];
  const current = songs[keepIndex];
  if (!current) return [...songs];
  const rest = songs.filter((_, i) => i !== keepIndex);
  return [current, ...shuffleArray(rest)];
}

type QueueStateSlice = {
  queue: ArtistSong[];
  queueIndex: number;
  queueSource: QueueSource | null;
  repeatMode: RepeatMode;
};

type BootstrapQueueStateSlice = QueueStateSlice & {
  activeArtistSong: ArtistSong | null;
  activeTrack: ActiveTrack | null;
};

export function hasQueue(state: QueueStateSlice): boolean {
  return state.queue.length > 1 && state.queueSource !== null;
}

export function shouldCollapseQueue(state: {
  queue: ArtistSong[];
  queueIndex: number;
  activeTrack: ActiveTrack | null;
}): boolean {
  if (state.queue.length !== 1) return false;
  const onlySong = state.queue[0];
  if (!onlySong || state.queueIndex !== 0) return false;
  return state.activeTrack?.id === onlySong.id;
}

export const collapsedQueueState = {
  queue: [] as ArtistSong[],
  originalQueue: [] as ArtistSong[],
  queueIndex: -1,
  queueSource: null as QueueSource | null,
};

export function canBootstrapQueue(state: BootstrapQueueStateSlice): boolean {
  if (hasQueue(state)) return false;
  if (!state.activeArtistSong) return false;
  return state.activeTrack?.id === state.activeArtistSong.id;
}

export function hasNext(state: QueueStateSlice): boolean {
  if (!hasQueue(state)) return false;
  if (state.queueIndex < state.queue.length - 1) return true;
  return state.repeatMode === "all" && state.queue.length > 0;
}

export function hasPreviousSong(state: QueueStateSlice): boolean {
  return hasQueue(state) && state.queueIndex > 0;
}

export const REPEAT_MODE_CYCLE: RepeatMode[] = ["off", "all", "one"];

export function getNextRepeatMode(current: RepeatMode): RepeatMode {
  const idx = REPEAT_MODE_CYCLE.indexOf(current);
  return REPEAT_MODE_CYCLE[(idx + 1) % REPEAT_MODE_CYCLE.length];
}
