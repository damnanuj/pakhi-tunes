import type { Genre } from "src/types/genres.types";

export type GenreLink = Pick<Genre, "slug" | "name">;

/** `color` → card background, dark enough for white text */
export type StaticGenre = GenreLink & { color: string };

/**
 * The genres on the Search page, kept in the app so opening it needs no request.
 * → same slugs, names and order as the server's genre list; songs load when one is opened
 */
export const GENRES: readonly StaticGenre[] = [
  { slug: "romance", name: "Romance", color: "#B8325E" },
  { slug: "sad", name: "Sad Songs", color: "#3F5C8C" },
  { slug: "rock", name: "Rock", color: "#A63A2B" },
  { slug: "pop", name: "Pop", color: "#7A3E9D" },
  { slug: "dance", name: "Dance", color: "#B8450E" },
  { slug: "hiphop", name: "Hip Hop & Party", color: "#7C2D6B" },
  { slug: "ghazals", name: "Ghazals", color: "#1F6F5C" },
  { slug: "indie", name: "Indie", color: "#4F7414" },
  { slug: "lofi", name: "Lo-Fi & Chill", color: "#3B3F9E" },
  { slug: "retro", name: "Retro", color: "#8C4A2F" },
  { slug: "unplugged", name: "Unplugged", color: "#0F6E7C" },
  { slug: "devotional", name: "Devotional & Sufi", color: "#96590B" },
];
