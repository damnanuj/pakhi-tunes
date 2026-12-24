import { ScrollView, StyleSheet, View } from "react-native";
import { useIsRestoring } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { YStack } from "tamagui";
import { scale, verticalScale } from "src/utils/functions/dimensions";
import themeColors from "src/utils/theme/colors";
import AppHeader from "src/components/AppHeader";
import ConnectionErrorState from "src/components/ConnectionErrorState";
import { useNetwork } from "src/contexts/NetworkContext";
import {
  useConnectionErrorProps,
  useRefreshable,
  useScrollBottomInset,
} from "src/hooks";
import HomeGreeting from "../components/HomeGreeting";
import FeaturedCards from "../components/FeaturedCards";
import NewAlbumsSection from "../components/NewAlbumsSection";
import NewSongsSection from "../components/NewSongsSection";
import TopArtistsSection from "../components/TopArtistsSection";
import NearbyListeningCard from "../components/NearbyListeningCard";
import MusicDnaCard from "src/features/Taste/components/MusicDnaCard";
import MadeForYouRow from "src/features/Mix/components/MadeForYouRow";
import JumpBackInGrid from "src/features/Recents/components/JumpBackInGrid";
import BecauseYouListenedRow from "src/features/Recommendations/components/BecauseYouListenedRow";
import NewFromArtistsRow from "src/features/Recommendations/components/NewFromArtistsRow";
import TrendingSongsRow from "src/features/Recommendations/components/TrendingSongsRow";
import RejoinRoomCard from "src/features/NearbySession/components/RejoinRoomCard";
import { openListenTogether } from "src/features/NearbySession/utils/openListenTogether";
import TrendingPlaylistsRow from "src/features/Recommendations/components/TrendingPlaylistsRow";
import { useHomeLanguages, useIsTasteLoaded } from "src/features/Taste/store/tasteStore";
import { homeQueryKeys, useHomePageQueries } from "../hooks/useHomePageQueries";
import { useRefreshHomeOnAppOpen } from "../store/homeRefreshStore";

const SECTION_GAP = verticalScale(20);

function HomeSections() {
  const router = useRouter();
  return (
    <>
      <View style={{ paddingHorizontal: scale(20) }}>
        <RejoinRoomCard bottomGap={SECTION_GAP} onRejoined={() => openListenTogether(router)} />
      </View>
      <MusicDnaCard bottomGap={SECTION_GAP} />
      <View style={{ marginBottom: SECTION_GAP }}>
        <NearbyListeningCard />
      </View>
      <JumpBackInGrid bottomGap={SECTION_GAP} />
      <View style={{ marginBottom: SECTION_GAP }}>
        <FeaturedCards />
      </View>
      <MadeForYouRow bottomGap={SECTION_GAP} />
      <BecauseYouListenedRow bottomGap={SECTION_GAP} />
      {/* → kept away from Made for you: both rows carry big numbers */}
      <TrendingSongsRow bottomGap={SECTION_GAP} />
      <View style={{ marginBottom: SECTION_GAP }}>
        <NewSongsSection />
      </View>
      <NewFromArtistsRow bottomGap={SECTION_GAP} />
      <View style={{ marginBottom: SECTION_GAP }}>
        <NewAlbumsSection />
      </View>
      <TrendingPlaylistsRow bottomGap={SECTION_GAP} />
      <TopArtistsSection />
    </>
  );
}

export default function HomePage() {
  useRefreshHomeOnAppOpen();
  const isRestoring = useIsRestoring();
  const isTasteLoaded = useIsTasteLoaded();
  // → both saved copies must be in memory: the Home data, and who finished the Music DNA setup
  const isReady = !isRestoring && isTasteLoaded;
  const homeLanguages = useHomeLanguages();
  const { isOffline, bannerPhase } = useNetwork();
  const {
    hasDisplayableContent,
    isAnyFetching,
    allFailedWithoutData,
    refetchAll,
  } = useHomePageQueries();
  const connectionErrorProps = useConnectionErrorProps({
    isOffline,
    refetch: refetchAll,
    isFetching: isAnyFetching,
  });
  const { refreshControl } = useRefreshable({
    queryKeys: homeQueryKeys(homeLanguages),
  });
  const scrollBottomPadding = useScrollBottomInset({
    includeTabBar: true,
    extra: verticalScale(20),
  });

  const isRecoveringFromOffline = bannerPhase === "reconnected";

  const showFallback =
    isReady &&
    !hasDisplayableContent &&
    (isOffline || (allFailedWithoutData && !isRecoveringFromOffline));

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <AppHeader />
      <View style={{ marginBottom: SECTION_GAP }}>
        <HomeGreeting />
      </View>
      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          scrollEnabled={!showFallback}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: scrollBottomPadding,
          }}
          refreshControl={showFallback ? undefined : refreshControl}
        >
          {isReady && !showFallback ? <HomeSections /> : null}
        </ScrollView>
        {showFallback ? (
          <View style={styles.errorOverlay}>
            <ConnectionErrorState {...connectionErrorProps} />
          </View>
        ) : null}
      </View>
    </YStack>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: themeColors.dark.background,
  },
});
