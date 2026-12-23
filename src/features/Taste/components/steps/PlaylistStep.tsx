import { useCallback, useMemo } from "react";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { useTastePlaylists } from "../../queries/tasteQuery";
import { useTasteStore } from "../../store/tasteStore";
import type { TasteOption } from "../../types/taste.types";
import { toTastePick } from "../../utils/toTastePick";
import { useOptionsWithPicks } from "../../utils/useOptionsWithPicks";
import TasteChip from "../TasteChip";
import TasteOptionGrid from "../TasteOptionGrid";

function SectionLabel({ text }: { text: string }) {
  return (
    <MyText fontSize={moderateScale(15)} weight="700" color={themeColors.dark.onSurface}>
      {text}
    </MyText>
  );
}

export default function PlaylistStep({ bottomPadding }: { bottomPadding: number }) {
  const languages = useTasteStore((s) => s.draft.languages);
  const artists = useTasteStore((s) => s.draft.artists);
  const picked = useTasteStore((s) => s.draft.playlists);
  const genres = useTasteStore((s) => s.draft.genres);
  const togglePick = useTasteStore((s) => s.togglePick);
  const toggleGenre = useTasteStore((s) => s.toggleGenre);

  const artistIds = useMemo(() => artists.map((a) => a.id), [artists]);
  const { data, isLoading, isError, refetch } = useTastePlaylists(artistIds, languages);
  const items = useOptionsWithPicks(data?.playlists, picked);

  const selectedIds = useMemo(() => new Set(picked.map((p) => p.id)), [picked]);
  const onToggle = useCallback(
    (option: TasteOption) => togglePick("playlists", toTastePick(option)),
    [togglePick]
  );

  const moods = data?.genres ?? [];
  const header = (
    <YStack px={scale(20)} gap={verticalScale(12)} pb={verticalScale(4)}>
      {moods.length ? (
        <>
          <SectionLabel text="Moods" />
          <XStack flexWrap="wrap" gap={scale(8)}>
            {moods.map((mood) => (
              <TasteChip
                key={mood.id}
                label={mood.name}
                selected={genres.includes(mood.id)}
                onPress={() => toggleGenre(mood.id)}
              />
            ))}
          </XStack>
        </>
      ) : null}
      <YStack pt={moods.length ? verticalScale(12) : 0}>
        <SectionLabel text="Playlists" />
      </YStack>
    </YStack>
  );

  return (
    <TasteOptionGrid
      items={items}
      selectedIds={selectedIds}
      onToggle={onToggle}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
      emptyText="No playlists found yet."
      header={header}
      bottomPadding={bottomPadding}
    />
  );
}
