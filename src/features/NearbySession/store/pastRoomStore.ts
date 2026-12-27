import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** How long a listener who left can go back. Leaving is easily done by mistake. */
const REJOIN_MS = 3 * 60_000;

export type PastRoom = {
  sessionId: string;
  roomCode: string;
  role: "host" | "listener";
  hostName: string;
  /** Phone time until which a listener who left can go back. Not set while they are in the room. */
  rejoinUntil?: number;
};

type PastRoomState = {
  room: PastRoom | null;
  remember: (room: PastRoom) => void;
  /** The listener left: the room is forgotten a few minutes later, not at once. */
  startRejoinTime: (sessionId: string) => void;
  forget: (sessionId: string) => void;
};

/**
 * The private room this person is in, kept on the phone. If the app closes or
 * crashes, or a listener leaves, it is still here and they can rejoin
 * (RejoinRoomCard). A room that ended is forgotten.
 */
export const usePastRoomStore = create<PastRoomState>()(
  persist(
    (set, get) => ({
      room: null,
      remember: (room) => {
        const known = get().room;
        const isKnown = known?.sessionId === room.sessionId && known.roomCode === room.roomCode;
        // → called on every sync, but the phone is only written to when something changes
        if (!isKnown || known.rejoinUntil) set({ room });
      },
      startRejoinTime: (sessionId) => {
        const { room } = get();
        if (room?.sessionId !== sessionId) return;
        set({ room: { ...room, rejoinUntil: Date.now() + REJOIN_MS } });
      },
      forget: (sessionId) => {
        if (get().room?.sessionId === sessionId) set({ room: null });
      },
    }),
    {
      name: "nearby-session-room",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ room }) => ({ room }),
      // → version 0 was the whole room as older apps saved it
      version: 1,
      migrate: () => ({ room: null }),
    }
  )
);
