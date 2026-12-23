import { getSongCoverUrl } from "src/utils/functions/songImage";
import type { TasteOption, TastePick } from "../types/taste.types";

/** Grid option → the small shape saved in the listener's picks. */
export function toTastePick(option: TasteOption): TastePick {
  return {
    id: option.id,
    name: option.name,
    image: getSongCoverUrl(option.image ?? [], "500x500"),
  };
}
