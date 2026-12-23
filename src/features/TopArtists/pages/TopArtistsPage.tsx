import { useState } from "react";
import { YStack } from "tamagui";
import themeColors from "src/utils/theme/colors";
import { verticalScale } from "src/utils/functions/dimensions";
import ScreenHeader from "src/components/ScreenHeader";
import SearchBar from "src/features/Home/components/SearchBar";
import LibraryArtistsGrid from "src/features/Library/components/LibraryArtistsGrid";

/** Home → Top Artists → See all: the listener's artists, with artist search */
export default function TopArtistsPage() {
  const [search, setSearch] = useState("");

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <ScreenHeader title="Top Artists" showBack />
      <YStack pb={verticalScale(16)}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search artists" />
      </YStack>
      <YStack flex={1}>
        <LibraryArtistsGrid search={search} />
      </YStack>
    </YStack>
  );
}
