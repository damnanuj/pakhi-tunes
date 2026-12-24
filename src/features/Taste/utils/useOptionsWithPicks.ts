import { useMemo, useState } from "react";
import type { TasteOption, TastePick } from "../types/taste.types";

const pickToOption = (pick: TastePick): TasteOption => ({
  id: pick.id,
  name: pick.name,
  image: pick.image ? [{ quality: "500x500", url: pick.image }] : [],
});

/**
 * Options for a step + the listener's picks that aren't in them
 * (e.g. Hindi artists after Hindi was removed), shown first so they can be unselected.
 * Picks seen when the step opened stay in the grid after unselecting, so a mis-tap is easy to undo.
 */
export function useOptionsWithPicks(items: TasteOption[] | undefined, picked: TastePick[]) {
  const [openedWith] = useState(picked);

  return useMemo(() => {
    const list = items ?? [];
    const listed = new Set(list.map((item) => item.id));
    const extra = new Map<string, TasteOption>();
    for (const pick of [...openedWith, ...picked]) {
      if (!listed.has(pick.id) && !extra.has(pick.id)) extra.set(pick.id, pickToOption(pick));
    }
    return [...extra.values(), ...list];
  }, [items, picked, openedWith]);
}
