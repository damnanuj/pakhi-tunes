import { useEffect, useState } from "react";
import { View } from "react-native";
import { YStack } from "tamagui";
import { useLocalSearchParams, useRouter } from "expo-router";
import ScreenHeader from "src/components/ScreenHeader";
import PillTabs, { type PillTabItem } from "src/components/PillTabs";
import themeColors from "src/utils/theme/colors";
import { verticalScale } from "src/utils/functions/dimensions";
import { useScrollBottomInset } from "src/hooks";
import { useAuth } from "src/features/auth/hooks/useAuth";
import NearbySessionsPanel from "../components/NearbySessionsPanel";
import PrivateRoomPanel from "../components/PrivateRoomPanel";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import {
  NEARBY_HOME_REDIRECT,
  redirectToSignInForNearby,
} from "../utils/nearbyAuthGate";
import { selectListenTogetherTab, type ListenTogetherTab } from "../utils/openListenTogether";

const SESSION_TABS: PillTabItem[] = [
  { id: "nearby", label: "Nearby" },
  { id: "room", label: "Room" },
];

function parseTabParam(tab: string | string[] | undefined): ListenTogetherTab | null {
  const value = Array.isArray(tab) ? tab[0] : tab;
  return value === "nearby" || value === "room" ? value : null;
}

export default function NearbySessionsPage() {
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: string | string[] }>();
  const { isAuthenticated, isHydrated } = useAuth();
  const currentTab = useNearbySessionStore(selectListenTogetherTab);
  const requestedTab = parseTabParam(tab);

  const [activeTab, setActiveTab] = useState(requestedTab ?? currentTab);

  const scrollBottomPadding = useScrollBottomInset({
    includeTabBar: true,
    extra: verticalScale(24),
  });

  useEffect(() => {
    if (!isHydrated || isAuthenticated) return;
    redirectToSignInForNearby(router, NEARBY_HOME_REDIRECT);
  }, [isAuthenticated, isHydrated, router]);

  useEffect(() => {
    if (requestedTab) setActiveTab(requestedTab);
    // → joining or creating a room opens its tab
    else if (currentTab === "room") setActiveTab("room");
  }, [currentTab, requestedTab]);

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <ScreenHeader title="Listen Together" showBack showSettings={false} />

      <View style={{ paddingVertical: verticalScale(12) }}>
        <PillTabs
          tabs={SESSION_TABS}
          activeId={activeTab}
          onTabChange={(id) => setActiveTab(id as ListenTogetherTab)}
        />
      </View>

      <YStack flex={1}>
        {activeTab === "nearby" ? (
          <NearbySessionsPanel bottomPadding={scrollBottomPadding} />
        ) : (
          <PrivateRoomPanel bottomPadding={scrollBottomPadding} />
        )}
      </YStack>
    </YStack>
  );
}
