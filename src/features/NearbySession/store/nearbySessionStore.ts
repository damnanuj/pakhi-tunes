import { create } from "zustand";
import type { RepeatMode } from "src/features/Player/types";
import type {
  ActiveSession,
  NearbySession,
  SessionListener,
  SessionQueueTrack,
  SessionRole,
} from "../types/session.types";

export type HostPlaybackAnchor = {
  positionMs: number;
  sentAt: number;
  playing: boolean;
};

type RoomState = {
  /** What this phone is in the room, or null outside of one. */
  role: SessionRole;
  /** The room as the server last described it, with the song that plays in it. */
  activeSession: ActiveSession | null;
  roomListeners: SessionListener[];
  roomQueue: SessionQueueTrack[];
  hostRepeatMode: RepeatMode;
  hostPlaybackAnchor: HostPlaybackAnchor | null;
  /** This phone is connected to the room. */
  isConnected: boolean;
  /** The host is connected; if not, the room waits for them. */
  isHostConnected: boolean;
  isApplyingRemoteSync: boolean;
};

type NearbySessionState = RoomState & {
  nearbySessions: NearbySession[];
  isScanning: boolean;
  scanRadiusMeters: number;
  locationPermission: "unknown" | "granted" | "denied";
  setNearbySessions: (sessions: NearbySession[]) => void;
  setIsScanning: (scanning: boolean) => void;
  setLocationPermission: (status: NearbySessionState["locationPermission"]) => void;
  resetSession: () => void;
};

const NO_ROOM: RoomState = {
  role: null,
  activeSession: null,
  roomListeners: [],
  roomQueue: [],
  hostRepeatMode: "off",
  hostPlaybackAnchor: null,
  isConnected: false,
  isHostConnected: true,
  isApplyingRemoteSync: false,
};

export const useNearbySessionStore = create<NearbySessionState>()((set) => ({
  ...NO_ROOM,
  nearbySessions: [],
  isScanning: false,
  scanRadiusMeters: 500,
  locationPermission: "unknown",
  setNearbySessions: (nearbySessions) => set({ nearbySessions }),
  setIsScanning: (isScanning) => set({ isScanning }),
  setLocationPermission: (locationPermission) => set({ locationPermission }),
  resetSession: () => set(NO_ROOM),
}));

/** The code of the private room, or null in a nearby session. */
export const selectRoomCode = (state: RoomState) => state.activeSession?.roomCode ?? null;
export const selectHostName = (state: RoomState) => state.activeSession?.hostName ?? "the host";

export function isListenerMode() {
  return useNearbySessionStore.getState().role === "listener";
}

export function isHostMode() {
  return useNearbySessionStore.getState().role === "host";
}

export function isPrivateRoomHost() {
  return isHostMode() && selectRoomCode(useNearbySessionStore.getState()) !== null;
}
