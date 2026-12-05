import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import type {
  RecapData,
  RecapResponse,
  RecapViewedResponse,
} from "../types/recap.types";

/** The signed-in user's recap. The token identifies the user. */
export async function getRecap(year: number): Promise<RecapData> {
  const { data } = await apiClient.get<RecapResponse>(endpoints.recap(year));
  return data.data;
}

/** Whether the signed-in user has already opened this year's recap. */
export async function getRecapViewed(year: number): Promise<boolean> {
  const { data } = await apiClient.get<RecapViewedResponse>(
    endpoints.recapViewed(year)
  );
  return data.data.viewed;
}

/** Remembers on the account that this year's recap was opened. */
export async function markRecapViewed(year: number): Promise<void> {
  await apiClient.put(endpoints.recapViewed(year));
}
