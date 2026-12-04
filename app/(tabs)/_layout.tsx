import { useEffect } from "react";
import { View } from "react-native";
import { Tabs } from "expo-router";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import BottomTabBar from "src/components/BottomTabBar";
import { MiniPlayer } from "src/features/Player";
import RecapPromoGate from "src/features/Recap/components/RecapPromoGate";

function renderTabBar(props: BottomTabBarProps) {
  return (
    <View style={{ position: "relative", width: "100%" }}>
      <MiniPlayer />
      <BottomTabBar {...props} />
    </View>
  );
}

export default function TabLayout() {
  useEffect(() => {
    void import("src/features/auth/pages/AuthPage");
  }, []);

  return (
    <>
      <Tabs
        tabBar={renderTabBar}
        screenOptions={{
          headerShown: false,
          // Hidden tabs stop re-rendering until they are focused again, so a tab
          // switch only renders the tab being opened. State and scroll are kept.
          freezeOnBlur: true,
        }}
      >
        <Tabs.Screen name="home" options={{ title: "Home" }} />
        <Tabs.Screen name="explore" options={{ title: "Search" }} />
        <Tabs.Screen name="library" options={{ title: "Library" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      </Tabs>
      {/* Launch popup for the year-end recap; only on the main tabs. */}
      <RecapPromoGate />
    </>
  );
}
