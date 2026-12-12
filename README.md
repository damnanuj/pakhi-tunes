<div align="center">

<img src="./assets/images/pakhi-bird-icon.png" alt="Pakhi Tunes logo" width="96" />

# Pakhi Tunes

**A social music streaming app for Android and iOS: stream, download, and listen together in real time.**

<img width="1600" height="827" alt="screenshots" src="https://github.com/user-attachments/assets/a461edf6-f9c5-40d7-9cf4-078e50220422" />
<img width="1600" height="840" alt="banner" src="https://github.com/user-attachments/assets/ed1f40ad-0766-4b8d-8e0d-918f4addd79f" />



![Version](https://img.shields.io/badge/version-1.5.0-black)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-lightgrey)

</div>

---

## Overview

**Pakhi Tunes** is a cross-platform mobile music player built with React Native and Expo. Users can browse a large catalog of songs, albums, artists and playlists, stream in high quality, and save tracks for offline listening. Its main feature is **Listen Together**: you can discover people nearby who are playing music and join their session, or start a private room with friends where everyone hears the same track at the same moment and adds songs to one shared queue.

The app works without an account. Guests can start listening right away, and when they sign in, their favorites and listening history sync to their account automatically.

---

## Key Features

### Streaming & Playback
- **High-quality streaming** at 320, 160 or 96 kbps. If the preferred quality isn't available, the app falls back to another bitrate automatically.
- **Full-screen player** and a persistent **mini player**, with shuffle, repeat (off / one / all), and an **Up Next** queue.
- **Synced lyrics panel** for supported tracks.
- **Smart suggestions** add related songs to the queue so playback keeps going.
- **Background playback** with lock-screen and notification controls, powered by `react-native-track-player`.

### Discovery
- **Home feed** with featured cards, new songs, new albums and top artists.
- **Explore & Search** across songs, albums, artists and playlists, with recent searches saved.
- **Genre, album, artist and curated playlist pages**, with infinite scrolling.

### Listen Together
- **Nearby Sessions**: location-based discovery (with a radar-style scan) finds listeners around you, and you can join their live session.
- **Private Rooms**: start a room, share a join code, and listen in sync with friends.
- **Shared queue**: every member can add tracks, and each track shows who added it.
- **Real-time sync** over WebSockets (Socket.IO) for playback state, position, members and queue. Reconnection is handled when the host drops.
- **Discoverability controls** let users choose whether other people can see them.

### Your Library
- **Favorites**, **listening history**, and **custom playlists** with sort options and cover art.
- **Offline downloads** with a choice of quality, progress indicators, and offline fallback when there's no connection.

### Year-End Recap
A personalized, story-style **annual Recap** with animated slides: total minutes listened, your first song of the year, top artists, top songs, your most-replayed track, discovery stats, and a listening "personality."

### Accounts & Experience
- **Email/password and Google Sign-In** via Firebase Authentication.
- **Guest mode** with generous limits (listening time, favorites, history and downloads). Guest data moves to your account when you sign up.
- **Push notifications** via Firebase Cloud Messaging and Notifee.
- **Over-the-air updates** through EAS Update, plus in-app prompts when a new version is available.
- **Network awareness** with an offline banner, cached queries and helpful error states.
- **Polished UI** with skeleton loaders, Lottie animations, blur effects and a custom bottom tab bar.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | [Expo](https://expo.dev) SDK 54, React Native 0.81, React 19 |
| Language | TypeScript |
| Navigation | Expo Router (file-based, typed routes), native bottom tabs |
| UI | [Tamagui](https://tamagui.dev), Lucide icons, Reanimated, Lottie, Linear Gradient, Blur |
| Audio | `react-native-track-player` |
| Server state | TanStack React Query, persisted with AsyncStorage |
| Client state | Zustand |
| Networking | Axios, Socket.IO client |
| Auth & messaging | Firebase Auth, Google Sign-In, Firebase Cloud Messaging, Notifee |
| Device APIs | Expo Location, Expo File System, NetInfo |
| Tooling | EAS Build & EAS Update, Biome, Jest (`jest-expo`), patch-package |

---

## Project Structure

```
pakhi-tunes/
├── app/                    # Expo Router routes (screens & layouts)
│   ├── (tabs)/             # Home, Explore and Library tab stacks
│   ├── player.tsx          # Full-screen player
│   ├── recap.tsx           # Year-end Recap
│   ├── auth.tsx            # Sign in / sign up
│   └── entry.tsx           # Onboarding entry screen
├── src/
│   ├── features/           # Feature modules (one folder per domain)
│   │   ├── Player/         # Playback, queue, lyrics, mini player
│   │   ├── NearbySession/  # Nearby discovery, private rooms, real-time sync
│   │   ├── Downloads/      # Offline downloads
│   │   ├── Recap/          # Story-style annual recap
│   │   ├── Playlist/       # User playlists
│   │   ├── favorites/      # Favorites (local + synced)
│   │   ├── history/        # Listening history (local + synced)
│   │   ├── auth/ guest/    # Authentication & guest mode
│   │   ├── notifications/  # Push notifications
│   │   └── ...             # Home, Explore, Library, Profile, Genres, etc.
│   ├── components/         # Shared UI components
│   ├── hooks/              # Shared hooks
│   ├── services/           # Catalog API services
│   ├── types/              # Shared TypeScript types
│   └── utils/              # API client, theme, helpers
├── assets/                 # Images, fonts, Lottie animations
├── service.ts              # Background playback service
├── app.json                # Expo configuration
└── eas.json                # EAS build profiles
```

Each feature module follows the same layout (`pages/`, `components/`, `hooks/`, `services/`, `store/`, `queries/`, `types/`), so the codebase stays organized as it grows.

---

## Getting Started

### Prerequisites

- **Node.js** 20.19.4 or newer
- **npm**
- **Android Studio** (for Android) and/or **Xcode** (for iOS, macOS only)
- An **Expo account** and the EAS CLI, if you plan to build or publish updates

> Pakhi Tunes uses native modules (Track Player, Firebase, Google Sign-In), so it runs in a **development build**, not in Expo Go.

### Installation

```bash
git clone https://github.com/damnanuj/pakhi-tunes.git
cd pakhi-tunes
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_API_BASE_URL=<your-backend-url>
EXPO_PUBLIC_SOCKET_URL=<your-socket-server-url>
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=<your-google-web-client-id>
EXPO_PUBLIC_ANALYTICS_TRACKING_ENABLED=false
```

| Variable | Description |
| --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | Base URL of the Pakhi Tunes REST API |
| `EXPO_PUBLIC_SOCKET_URL` | Socket.IO server for Listen Together (falls back to the API URL) |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | OAuth web client ID for Google Sign-In |
| `EXPO_PUBLIC_ANALYTICS_TRACKING_ENABLED` | Turns listening analytics and presence tracking on or off |

Firebase is set up through `google-services.json` (Android). For iOS, add your own `GoogleService-Info.plist`.

### Run the App

```bash
# Start the Metro bundler
npm start

# Build and run on a device or emulator
npm run android
npm run ios
```

### Useful Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the dev server with a cleared cache |
| `npm run android` / `npm run ios` | Build and run a native development build |
| `npm run rebuild:android` / `npm run rebuild:ios` | Clean prebuild, then run |
| `npm run prebuild:clean` | Regenerate the native projects |
| `npm run update:preview` | Publish an OTA update to the preview channel |
| `npm run update:production` | Publish an OTA update to the production channel |
| `npm test` | Run the Jest test suite |

---

## Builds & Releases

The app is built and shipped with **EAS**. `eas.json` defines three profiles:

| Profile | Purpose |
| --- | --- |
| `development` | Development client for local debugging |
| `preview` | Internal-distribution APK for testing |
| `production` | Store-ready release build |

```bash
eas build --profile preview --platform android
eas build --profile production --platform android
```

JavaScript-only changes can go out instantly as over-the-air updates with `npm run update:preview` or `npm run update:production`.

---

## Architecture Highlights

- **Feature-first modules** keep each domain's UI, state, data fetching and types together.
- **Offline-first data**: React Query caches are saved to AsyncStorage, so the app opens instantly and keeps working when connectivity is poor.
- **Local-first guest data**: favorites and history are stored on the device for guests and reconciled with the server after sign-in.
- **Background-safe audio**: a dedicated playback service handles remote controls and listening-time tracking even when the app is backgrounded.
- **Real-time sessions**: host and listener state is reconciled over Socket.IO, with locks to prevent race conditions when tracks advance.

---

## Feedback & Support

Have an idea or found a bug? Get in touch through [damnanuj.com/contact](https://www.damnanuj.com/contact).

---

## Author

**Anuj Kumar** · [@damnanuj](https://github.com/damnanuj)

- Website: [damnanuj.com](https://www.damnanuj.com)
- Instagram: [@damnanuj](https://www.instagram.com/damnanuj/)

<div align="center">

Made with ♪ by Anuj

</div>
