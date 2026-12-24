import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type PastRoom = {
  sessionId: string;
  roomCode: string;
  role: "host" | "listener";
  hostName: string;
};

type PastRoomState = {
  room: PastRoom | null;
  remember: (room: PastRoom) => void;
  forget: (sessionId: string) => void;
};

/**
 * The private room this person is in, kept on the phone. If the app closes or
 * crashes, it is still here afterwards and they can rejoin (RejoinRoomCard).
 * Leaving or ending the room forgets it.
 */
export const usePastRoomStore = create<PastRoomState>()(
  persist(
    (set, get) => ({
      room: null,
      remember: (room) => {
        const known = get().room;
        // → called on every sync, but the phone is only written to when the room changes
        if (known?.sessionId !== room.sessionId || known.roomCode !== room.roomCode) set({ room });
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
