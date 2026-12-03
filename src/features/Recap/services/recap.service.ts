import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import type { RecapData, RecapResponse } from "../types/recap.types";

/** The signed-in user's recap. The token identifies the user. */
export async function getRecap(year: number): Promise<RecapData> {
  const { data } = await apiClient.get<RecapResponse>(endpoints.recap(year));
  return data.data;
}
