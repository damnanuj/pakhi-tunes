export const endpoints = {
  genres: "/genres",
  genreSongs: (slug: string) => `/genres/${encodeURIComponent(slug)}/songs`,
  topArtists: "/top-artists",
  artistSongs: (artistId: string) => `/top-artists/${artistId}/songs`,
  newReleases: "/new-releases",
  albumSongs: (albumId: string) => `/albums/${albumId}/songs`,
  catalogPlaylistSongs: (playlistId: string) =>
    `/catalog-playlists/${encodeURIComponent(playlistId)}/songs`,
  songSearch: "/songs/search",
  songs: {
    search: "/songs/search",
    item: (id: string) => `/songs/${encodeURIComponent(id)}`,
    suggestions: (id: string) =>
      `/songs/${encodeURIComponent(id)}/suggestions`,
    lyrics: (id: string) => `/songs/${encodeURIComponent(id)}/lyrics`,
  },
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    google: "/auth/google",
    me: "/auth/me",
  },
  favorites: {
    list: "/favorites",
    bulk: "/favorites/bulk",
    item: (songId: string) => `/favorites/${encodeURIComponent(songId)}`,
    status: (songId: string) =>
      `/favorites/${encodeURIComponent(songId)}/status`,
  },
  history: {
    list: "/history",
    bulk: "/history/bulk",
    item: (songId: string) => `/history/${encodeURIComponent(songId)}`,
  },
  playlists: {
    list: "/playlists",
    item: (id: string) => `/playlists/${encodeURIComponent(id)}`,
    addSong: (id: string) =>
      `/playlists/${encodeURIComponent(id)}/songs`,
    removeSong: (id: string, songId: string) =>
      `/playlists/${encodeURIComponent(id)}/songs/${encodeURIComponent(songId)}`,
    addSongBulk: "/playlists/add-song",
    containing: (songId: string) =>
      `/playlists/containing/${encodeURIComponent(songId)}`,
  },
  sessions: {
    create: "/sessions",
    nearby: "/sessions/nearby",
    me: "/sessions/me",
    createRoom: "/sessions/room",
    byCode: (code: string) => `/sessions/room/${encodeURIComponent(code)}`,
    item: (id: string) => `/sessions/${encodeURIComponent(id)}`,
    position: (id: string) =>
      `/sessions/${encodeURIComponent(id)}/position`,
  },
  users: {
    discoverable: "/users/me/discoverable",
    preferences: "/users/me/preferences",
  },
  appConfig: "/app-config",
  guests: {
    ping: "/guests/ping",
  },
  presence: {
    heartbeat: "/presence/heartbeat",
    end: "/presence/end",
  },
  listening: {
    report: "/listening/report",
  },
  recommendations: {
    upNext: "/recommendations/up-next",
    becauseYouListened: "/recommendations/because-you-listened",
    newFromArtists: "/recommendations/new-from-artists",
    trendingPlaylists: "/recommendations/trending-playlists",
    trendingSongs: "/recommendations/trending-songs",
  },
  mixes: {
    list: "/mixes",
  },
  recents: {
    sync: "/recents/sync",
  },
  taste: {
    languages: "/taste/languages",
    artists: "/taste/artists",
    albums: "/taste/albums",
    playlists: "/taste/playlists",
    me: "/taste/me",
  },
  recap: (year: number) => `/recap/${year}`,
  recapViewed: (year: number) => `/recap/${year}/viewed`,
  recapEvents: (year: number) => `/recap/${year}/events`,
  devices: {
    register: "/devices/register",
    unlink: "/devices/unlink",
    item: (installationId: string) =>
      `/devices/${encodeURIComponent(installationId)}`,
  },
} as const;
