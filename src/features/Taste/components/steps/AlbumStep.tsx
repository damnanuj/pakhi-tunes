import { useCallback, useMemo } from "react";
import { useTasteAlbums } from "../../queries/tasteQuery";
import { useTasteStore } from "../../store/tasteStore";
import type { TasteOption } from "../../types/taste.types";
import { toTastePick } from "../../utils/toTastePick";
import { useOptionsWithPicks } from "../../utils/useOptionsWithPicks";
import TasteOptionGrid from "../TasteOptionGrid";

export default function AlbumStep({ bottomPadding }: { bottomPadding: number }) {
  const languages = useTasteStore((s) => s.draft.languages);
  const artists = useTasteStore((s) => s.draft.artists);
  const picked = useTasteStore((s) => s.draft.albums);
  const togglePick = useTasteStore((s) => s.togglePick);

  const artistIds = useMemo(() => artists.map((a) => a.id), [artists]);
  const { data, isLoading, isError, refetch } = useTasteAlbums(artistIds, languages);
  const items = useOptionsWithPicks(data, picked);

  const selectedIds = useMemo(() => new Set(picked.map((a) => a.id)), [picked]);
  const onToggle = useCallback(
    (option: TasteOption) => togglePick("albums", toTastePick(option)),
    [togglePick]
  );

  return (
    <TasteOptionGrid
      items={items}
      selectedIds={selectedIds}
      onToggle={onToggle}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
      emptyText={
        artistIds.length
          ? "No albums found for these artists."
          : "Pick a few artists first to see their albums."
      }
      bottomPadding={bottomPadding}
    />
  );
}
