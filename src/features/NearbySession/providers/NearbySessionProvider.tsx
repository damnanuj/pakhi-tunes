import type { ReactNode } from "react";
import { useHostPlayback } from "../hooks/useHostPlayback";
import { useListenerPlayback } from "../hooks/useListenerPlayback";
import { useNearbyHosting } from "../hooks/useNearbyHosting";
import { useRoomConnection } from "../hooks/useRoomConnection";
import { useRoomEvents } from "../hooks/useRoomEvents";

/** Runs Listen Together. Screens read the room store and call sync/roomActions. */
export function NearbySessionProvider({ children }: { children: ReactNode }) {
  useRoomConnection();
  useRoomEvents();
  useHostPlayback();
  useListenerPlayback();
  useNearbyHosting();
  return children;
}
