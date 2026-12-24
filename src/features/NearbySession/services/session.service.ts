import type { AxiosError } from "axios";
import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import type { AuthUser } from "src/features/auth/types/auth.types";
import type {
  ActiveSession,
  NearbySession,
  RoomPlace,
  RoomPlayback,
} from "../types/session.types";

type ApiEnvelope<T> = {
  data: T;
  error: Record<string, unknown>;
  isSuccess: boolean;
};

export async function fetchNearbySessions(params: {
  lat: number;
  lng: number;
  radius?: number;
}) {
  const { data } = await apiClient.get<
    ApiEnvelope<{ sessions: NearbySession[]; radiusMeters: number }>
  >(endpoints.sessions.nearby, {
    params: {
      lat: params.lat,
      lng: params.lng,
      radius: params.radius,
    },
  });
  return data.data;
}

export async function startNearbySession(payload: RoomPlayback & RoomPlace) {
  const { data } = await apiClient.post<
    ApiEnvelope<{ session: ActiveSession }>
  >(endpoints.sessions.create, payload);
  return data.data.session;
}

export async function createPrivateRoom(payload: Partial<RoomPlayback>) {
  const { data } = await apiClient.post<
    ApiEnvelope<{ session: ActiveSession }>
  >(endpoints.sessions.createRoom, payload);
  return data.data.session;
}

/** Null if no open room has this code. */
export async function fetchSessionByCode(code: string) {
  try {
    const { data } = await apiClient.get<
      ApiEnvelope<{ session: ActiveSession }>
    >(endpoints.sessions.byCode(code));
    return data.data.session;
  } catch (error) {
    if ((error as AxiosError).response?.status === 404) return null;
    throw error;
  }
}

export async function fetchMySession() {
  const { data } = await apiClient.get<
    ApiEnvelope<{ session: ActiveSession | null }>
  >(endpoints.sessions.me);
  return data.data.session;
}

export async function stopHostSession(sessionId: string) {
  const { data } = await apiClient.delete<
    ApiEnvelope<{ stopped: boolean }>
  >(endpoints.sessions.item(sessionId));
  return data.data;
}

export async function updateDiscoverable(discoverable: boolean) {
  const { data } = await apiClient.patch<
    ApiEnvelope<{ user: AuthUser }>
  >(endpoints.users.discoverable, { discoverable });
  return data.data.user;
}
