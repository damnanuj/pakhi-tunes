import { useCallback, useMemo } from "react";
import { useTasteArtists } from "../../queries/tasteQuery";
import { useTasteStore } from "../../store/tasteStore";
import type { TasteOption } from "../../types/taste.types";
import { toTastePick } from "../../utils/toTastePick";
import { useOptionsWithPicks } from "../../utils/useOptionsWithPicks";
import TasteOptionGrid from "../TasteOptionGrid";

export default function ArtistStep({ bottomPadding }: { bottomPadding: number }) {
  const languages = useTasteStore((s) => s.draft.languages);
  const picked = useTasteStore((s) => s.draft.artists);
  const togglePick = useTasteStore((s) => s.togglePick);
  const { data, isLoading, isError, refetch } = useTasteArtists(languages);
  const items = useOptionsWithPicks(data, picked);

  const selectedIds = useMemo(() => new Set(picked.map((a) => a.id)), [picked]);
  const onToggle = useCallback(
    (option: TasteOption) => togglePick("artists", toTastePick(option)),
    [togglePick]
  );

  return (
    <TasteOptionGrid
      items={items}
      selectedIds={selectedIds}
      onToggle={onToggle}
      round
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
      emptyText="No artists found for these languages."
      bottomPadding={bottomPadding}
    />
  );
}
