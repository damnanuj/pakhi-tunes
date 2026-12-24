import type { Genre } from "src/types/genres.types";

export type GenreLink = Pick<Genre, "slug" | "name">;

/**
 * The genres on the Search page, kept in the app so opening it needs no request.
 * → same slugs, names and order as the server's genre list; songs load when one is opened
 */
export const GENRES: readonly GenreLink[] = [
  { slug: "romance", name: "Romance" },
  { slug: "sad", name: "Sad Songs" },
  { slug: "rock", name: "Rock" },
  { slug: "pop", name: "Pop" },
  { slug: "dance", name: "Dance" },
  { slug: "hiphop", name: "Hip Hop & Party" },
  { slug: "ghazals", name: "Ghazals" },
  { slug: "indie", name: "Indie" },
  { slug: "lofi", name: "Lo-Fi & Chill" },
  { slug: "retro", name: "Retro" },
  { slug: "unplugged", name: "Unplugged" },
  { slug: "devotional", name: "Devotional & Sufi" },
];
