import { useCallback, type ReactElement } from "react";
import { FlatList, type ListRenderItem, View } from "react-native";
import { XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import themeColors from "src/utils/theme/colors";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import { moderateScale, scale, SCREEN_WIDTH, verticalScale } from "src/utils/functions/dimensions";
import type { TasteOption } from "../types/taste.types";
import TasteOptionCard from "./TasteOptionCard";

const COLUMNS = 3;
const GAP = scale(14);
const SIDE = scale(20);
const CELL = (SCREEN_WIDTH - SIDE * 2 - GAP * (COLUMNS - 1)) / COLUMNS;

type Props = {
  items: TasteOption[];
  selectedIds: Set<string>;
  onToggle: (option: TasteOption) => void;
  round?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  emptyText: string;
  header?: ReactElement | null;
  bottomPadding: number;
};

function GridSkeleton({ round }: { round?: boolean }) {
  return (
    <YStack gap={verticalScale(20)} px={SIDE} pt={verticalScale(8)}>
      {Array.from({ length: 4 }, (_, row) => (
        <XStack key={row} gap={GAP}>
          {Array.from({ length: COLUMNS }, (_, col) => (
            <SkeletonPlaceholder
              key={col}
              width={CELL}
              height={CELL}
              borderRadius={round ? CELL / 2 : moderateScale(12)}
            />
          ))}
        </XStack>
      ))}
    </YStack>
  );
}

function GridMessage({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <YStack items="center" px={SIDE} py={verticalScale(40)} gap={verticalScale(12)}>
      <MyText fontSize={moderateScale(14)} color={themeColors.dark.textMuted} textAlign="center">
        {text}
      </MyText>
      {onRetry ? (
        <MyText fontSize={moderateScale(14)} weight="700" color={themeColors.dark.accent} onPress={onRetry}>
          Try again
        </MyText>
      ) : null}
    </YStack>
  );
}

export default function TasteOptionGrid({
  items,
  selectedIds,
  onToggle,
  round,
  isLoading,
  isError,
  onRetry,
  emptyText,
  header,
  bottomPadding,
}: Props) {
  const renderItem = useCallback<ListRenderItem<TasteOption>>(
    ({ item }) => (
      <View style={{ width: CELL }}>
        <TasteOptionCard
          name={item.name}
          subtitle={item.subtitle}
          imageUrl={getSongCoverUrl(item.image ?? [], "150x150")}
          round={round}
          selected={selectedIds.has(item.id)}
          onPress={() => onToggle(item)}
        />
      </View>
    ),
    [onToggle, round, selectedIds]
  );

  // → loading / error / empty still show the header (moods on the playlist step)
  const empty = isLoading ? (
    <GridSkeleton round={round} />
  ) : isError ? (
    <GridMessage text="Couldn't load this list." onRetry={onRetry} />
  ) : (
    <GridMessage text={emptyText} />
  );

  return (
    <FlatList
      data={isLoading || isError ? [] : items}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      numColumns={COLUMNS}
      columnWrapperStyle={{ gap: GAP, paddingHorizontal: SIDE }}
      contentContainerStyle={{ gap: verticalScale(18), paddingBottom: bottomPadding }}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      extraData={selectedIds}
      // → first tap picks a card even while the search keyboard is open
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      initialNumToRender={12}
    />
  );
}
