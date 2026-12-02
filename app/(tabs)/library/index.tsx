import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { YStack } from "tamagui";
import AppHeader from "src/components/AppHeader";
import DeferredScreen from "src/components/DeferredScreen";
import LibraryTabs, { type LibraryTabId } from "src/features/Library/components/LibraryTabs";
import LibraryPage from "src/features/Library/pages/LibraryPage";
import LibraryGridSkeleton from "src/features/Library/skeletons/LibraryGridSkeleton";
import { isLibraryTabId } from "src/features/Library/utils/navigateToLibraryTab";
import FavouritesPageSkeleton from "src/features/favorites/skeletons/FavouritesPageSkeleton";
import HistoryPageSkeleton from "src/features/history/skeletons/HistoryPageSkeleton";
import { useScrollBottomInset } from "src/hooks";
import { verticalScale } from "src/utils/functions/dimensions";
import themeColors from "src/utils/theme/colors";

/** Same as LibraryPage's gap below the sub-tabs. */
const SECTION_GAP = verticalScale(20);

function noop() {}

function LibraryListSkeleton({ tab }: { tab: LibraryTabId }) {
  const gridBottomPadding = useScrollBottomInset({
    includeTabBar: true,
    extra: verticalScale(16),
  });

  if (tab === "favorites") return <FavouritesPageSkeleton />;
  if (tab === "playlists") {
    return <LibraryGridSkeleton contentBottomPadding={gridBottomPadding} />;
  }
  // "recent" loads history; "downloads" is local and replaces this at once.
  return <HistoryPageSkeleton />;
}

/** Same layout as LibraryPage, with the skeleton of the sub-tab being opened. */
function LibraryFallback() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const activeTab: LibraryTabId = isLibraryTabId(tab) ? tab : "recent";

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <AppHeader />
      <View style={{ marginBottom: SECTION_GAP }}>
        <LibraryTabs activeTab={activeTab} onTabChange={noop} />
      </View>
      <YStack flex={1}>
        <LibraryListSkeleton tab={activeTab} />
      </YStack>
    </YStack>
  );
}

export default function LibraryScreen() {
  return (
    <DeferredScreen fallback={<LibraryFallback />}>
      <LibraryPage />
    </DeferredScreen>
  );
}
