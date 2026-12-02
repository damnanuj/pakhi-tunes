import { YStack } from "tamagui";
import AppHeader from "src/components/AppHeader";
import DeferredScreen from "src/components/DeferredScreen";
import ExplorePage from "src/features/Explore/pages/ExplorePage";
import SearchPageSkeleton from "src/features/Explore/skeletons/SearchPageSkeleton";
import SearchBar from "src/features/Home/components/SearchBar";
import { verticalScale } from "src/utils/functions/dimensions";
import themeColors from "src/utils/theme/colors";

/** Same layout as ExplorePage (header, search bar, list), list as skeleton. */
function ExploreFallback() {
  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <AppHeader />
      <SearchBar mode="search" value="" />
      <YStack flex={1} mt={verticalScale(12)}>
        <SearchPageSkeleton />
      </YStack>
    </YStack>
  );
}

export default function ExploreScreen() {
  return (
    <DeferredScreen fallback={<ExploreFallback />}>
      <ExplorePage />
    </DeferredScreen>
  );
}
