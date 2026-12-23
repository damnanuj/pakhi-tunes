import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import type { QueueSource } from "src/features/Player/types";
import type { DailyMix, DailyMixResponse } from "../types/mix.types";

export async function getDailyMix(): Promise<DailyMix> {
  const { data } = await apiClient.get<DailyMixResponse>(endpoints.mixes.daily);
  return data.data;
}

/** → a new mix id every day, so yesterday's queue never matches today's mix */
export const dailyMixSource = (mix: DailyMix): QueueSource => ({
  type: "mix",
  id: mix.id,
  name: mix.title,
});
