import apiClient from "src/utils/api/client";
import { endpoints } from "src/utils/endpoints";
import type { QueueSource } from "src/features/Player/types";
import type { Mix, MixList, MixListResponse } from "../types/mix.types";

export async function getMixes(): Promise<MixList> {
  const { data } = await apiClient.get<MixListResponse>(endpoints.mixes.list);
  return data.data;
}

/** → a rebuilt mix has a new id, so an old queue never matches a fresh mix */
export const mixSource = (mix: Mix): QueueSource => ({
  type: "mix",
  id: mix.id,
  name: mix.title,
});
