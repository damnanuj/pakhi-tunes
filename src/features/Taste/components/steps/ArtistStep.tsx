import { useCallback, useMemo, useState } from "react";
import { View } from "react-native";
import SearchBar from "src/features/Home/components/SearchBar";
import { mergeArtists, normalizeArtistName, useArtistSearch } from "src/hooks";
import type { SearchArtistItem } from "src/types/songSearch.types";
import { verticalScale } from "src/utils/functions/dimensions";
import { useTasteArtists } from "../../queries/tasteQuery";
import { useTasteStore } from "../../store/tasteStore";
import type { TasteOption } from "../../types/taste.types";
import { toTastePick } from "../../utils/toTastePick";
import { useOptionsWithPicks } from "../../utils/useOptionsWithPicks";
import TasteOptionGrid from "../TasteOptionGrid";

const toOption = ({ id, name, image }: SearchArtistItem): TasteOption => ({ id, name, image });
const nameOf = (option: TasteOption) => option.name;

/** Artists for the picked languages, plus a search over the whole catalog. */
export default function ArtistStep({ bottomPadding }: { bottomPadding: number }) {
  const [search, setSearch] = useState("");
  const languages = useTasteStore((s) => s.draft.languages);
  const picked = useTasteStore((s) => s.draft.artists);
  const togglePick = useTasteStore((s) => s.togglePick);
  const { data, isLoading, isError, refetch } = useTasteArtists(languages);
  // → artists picked from the search lead this grid once the search is cleared
  const options = useOptionsWithPicks(data, picked);
  const found = useArtistSearch(search);
  const { query, isSearching, artists } = found;

  // → built without the picks, so a card never moves when it is tapped
  const matches = useMemo(() => {
    if (!isSearching) return [];
    const local = (data ?? []).filter((item) => normalizeArtistName(item.name).includes(query));
    return mergeArtists(local, artists.map(toOption), nameOf);
  }, [artists, data, isSearching, query]);

  const selectedIds = useMemo(() => new Set(picked.map((a) => a.id)), [picked]);
  const onToggle = useCallback(
    (option: TasteOption) => togglePick("artists", toTastePick(option)),
    [togglePick]
  );

  const grid = isSearching
    ? {
        items: matches,
        isLoading: found.isPending && !matches.length,
        isError: found.isFailed && !matches.length,
        onRetry: () => void found.refetch(),
        emptyText: found.isLongEnough
          ? `No artists found for "${search.trim()}".`
          : "Keep typing to search all artists.",
      }
    : {
        items: options,
        isLoading,
        isError,
        onRetry: () => void refetch(),
        emptyText: "No artists found for these languages.",
      };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingBottom: verticalScale(16) }}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search your favorite artists" />
      </View>
      {/* → a new key starts each list at the top */}
      <TasteOptionGrid
        key={isSearching ? "search" : "all"}
        {...grid}
        selectedIds={selectedIds}
        onToggle={onToggle}
        round
        bottomPadding={bottomPadding}
      />
    </View>
  );
}
