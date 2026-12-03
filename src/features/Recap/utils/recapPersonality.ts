import type { RecapData } from "../types/recap.types";
import { formatCount } from "./recapFormat";

export type PersonalityKey =
  | "repeatOffender"
  | "loyalOne"
  | "languageHopper"
  | "explorer"
  | "vibeCurator";

export type Personality = {
  key: PersonalityKey;
  emoji: string;
  name: string;
  description: string;
  /** Three short lines that back the label up. */
  stats: string[];
};

const REPEAT_PLAYS = 50;
const LOYAL_SHARE = 0.35;
const HOPPER_LANGUAGES = 3;
const EXPLORER_SONGS = 150;

/** Rules are checked in order; the first match wins. */
export function getPersonality(data: RecapData): Personality {
  const topArtist = data.topArtists[0];
  const topShare =
    topArtist && data.totalMinutes > 0 ? topArtist.minutes / data.totalMinutes : 0;
  const languageNames = data.languages.map((l) => l.name);
  const replayed = data.mostReplayed;

  if (replayed && replayed.playCount >= REPEAT_PLAYS) {
    return {
      key: "repeatOffender",
      emoji: "🔁",
      name: "The Repeat Offender",
      description: "Once you love a song, you really love it. Skip button? Never heard of her.",
      stats: [
        `${replayed.title}: ${replayed.playCount} plays`,
        `${formatCount(data.totalMinutes)} minutes this year`,
        `${formatCount(data.uniqueSongs)} songs, but one true love`,
      ],
    };
  }

  if (topArtist && topShare >= LOYAL_SHARE) {
    return {
      key: "loyalOne",
      emoji: "💛",
      name: "The Loyal One",
      description: `${topArtist.name} had your heart all year. Others didn't stand a chance.`,
      stats: [
        `${Math.round(topShare * 100)}% of your time on ${topArtist.name}`,
        `${formatCount(topArtist.minutes)} minutes together`,
        `${formatCount(data.uniqueArtists)} artists tried`,
      ],
    };
  }

  if (data.languages.length >= HOPPER_LANGUAGES) {
    return {
      key: "languageHopper",
      emoji: "🌍",
      name: "The Language Hopper",
      description: "Music has no borders and neither do you.",
      stats: [
        `${data.languages.length} languages`,
        languageNames.slice(0, 3).join(" · "),
        `${formatCount(data.uniqueSongs)} songs explored`,
      ],
    };
  }

  if (data.uniqueSongs >= EXPLORER_SONGS) {
    return {
      key: "explorer",
      emoji: "🧭",
      name: "The Explorer",
      description: "Always hunting for the next banger. Your queue is a passport.",
      stats: [
        `${formatCount(data.uniqueSongs)} different songs`,
        `${formatCount(data.uniqueArtists)} artists`,
        `${formatCount(data.totalMinutes)} minutes`,
      ],
    };
  }

  return {
    key: "vibeCurator",
    emoji: "🎧",
    name: "The Vibe Curator",
    description: "You don't follow the mood. You set it.",
    stats: [
      `${formatCount(data.totalMinutes)} minutes of vibes`,
      `Top song: ${data.topSongs[0]?.title ?? replayed?.title ?? "—"}`,
      `${formatCount(data.uniqueArtists)} artists in rotation`,
    ],
  };
}
