import type { RecapData } from "../types/recap.types";

/**
 * Dummy recap data for building the slides before the API exists.
 * Replace with the real /recap/:year response when wiring.
 * artworkUrl is left empty on purpose so the fallback tiles get exercised.
 */
export const RECAP_MOCK: RecapData = {
  year: 2026,
  firstName: "Anuj",
  totalMinutes: 4320,
  firstSong: {
    songId: "mock-first",
    title: "Tum Hi Ho",
    artist: "Arijit Singh",
    artworkUrl: "",
    firstPlayedAt: "2026-02-14T10:00:00.000Z",
  },
  topArtists: [
    { name: "Arijit Singh", minutes: 1240 },
    { name: "Shreya Ghoshal", minutes: 610 },
    { name: "Diljit Dosanjh", minutes: 455 },
  ],
  topSongs: [
    { songId: "s1", title: "Kesariya", artist: "Arijit Singh", artworkUrl: "", minutes: 348, playCount: 87 },
    { songId: "s2", title: "Tum Hi Ho", artist: "Arijit Singh", artworkUrl: "", minutes: 212, playCount: 49 },
    { songId: "s3", title: "Heeriye", artist: "Jasleen Royal, Arijit Singh", artworkUrl: "", minutes: 176, playCount: 44 },
    { songId: "s4", title: "Chaleya", artist: "Arijit Singh, Shilpa Rao", artworkUrl: "", minutes: 151, playCount: 37 },
    { songId: "s5", title: "Lover", artist: "Diljit Dosanjh", artworkUrl: "", minutes: 129, playCount: 40 },
  ],
  mostReplayed: {
    songId: "s1",
    title: "Kesariya",
    artist: "Arijit Singh",
    artworkUrl: "",
    playCount: 87,
  },
  uniqueSongs: 312,
  uniqueArtists: 87,
  languages: [
    { name: "Hindi", songs: 214 },
    { name: "Punjabi", songs: 61 },
    { name: "English", songs: 37 },
  ],
};
