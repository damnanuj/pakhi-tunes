import "../tamagui-web.css";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import {
  useFonts,
  MPLUSRounded1c_100Thin,
  MPLUSRounded1c_300Light,
  MPLUSRounded1c_400Regular as MPlusRounded400,
  MPLUSRounded1c_500Medium as MPlusRounded500,
  MPLUSRounded1c_700Bold as MPlusRounded700,
  MPLUSRounded1c_800ExtraBold as MPlusRounded800,
  MPLUSRounded1c_900Black as MPlusRounded900,
} from "@expo-google-fonts/m-plus-rounded-1c";
import { SplashScreen, Stack } from "expo-router";
import { KeyboardProvider } from "react-native-keyboard-controller";
import Provider from "./Provider";

import {
  ThemeProviderCustom,
  useThemeController,
} from "src/contexts/ThemeContext/ThemeContext";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { queryClient } from "src/utils/query/queryClient";
import { homeCatalogPersistOptions } from "src/utils/query/homeCatalogPersister";
import { MiniPlayerRootLayer, PlayerProvider } from "src/features/Player";
import Snowfall from "src/components/Snowfall";
import AppToast from "src/components/toast/AppToast";
import GuestLimitDialog from "src/components/guestLimit/GuestLimitDialog";
import GuestListeningLimitDialog from "src/components/guestLimit/GuestListeningLimitDialog";
import GuestListeningGuard from "src/features/guest/providers/GuestListeningGuard";
import AuthProvider from "src/features/auth/providers/AuthProvider";
import GuestProvider from "src/features/guest/providers/GuestProvider";
import PresenceProvider from "src/features/presence/providers/PresenceProvider";
import NotificationProvider from "src/features/notifications/providers/NotificationProvider";
import FavoritesSyncProvider from "src/features/favorites/providers/FavoritesSyncProvider";
import HistorySyncProvider from "src/features/history/providers/HistorySyncProvider";
import RecentsSyncProvider from "src/features/Recents/providers/RecentsSyncProvider";
import { NearbySessionProvider } from "src/features/NearbySession";
import { NetworkProvider } from "src/contexts/NetworkContext";
import {
  AppConfigProvider,
  restoreWindowBackground,
} from "src/features/AppConfig";
import { useNetworkQuerySync } from "src/hooks/useNetworkQuerySync";
import { RecapPromoGate } from "src/features/Recap";

export { ErrorBoundary } from "expo-router";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // const [interLoaded, interError] = useFonts({
  //   Inter: require("@tamagui/font-inter/otf/Inter-Medium.otf"),
  //   InterBold: require("@tamagui/font-inter/otf/Inter-Bold.otf"),
  //   NeonRegular: require("../assets/fonts/SpaceMono-Regular.ttf"),
  // });

  // useEffect(() => {
  //   if (interLoaded || interError) {
  //     // Hide the splash screen after the fonts have loaded (or an error was returned) and the UI is ready.
  //     SplashScreen.hideAsync();
  //   }
  // }, [interLoaded, interError]);

  // if (!interLoaded && !interError) {
  //   return null;
  // }

  const [fontsLoaded] = useFonts({
    NeoNeon: require("../assets/fonts/NeoNeon.otf"),

    MPLUSRounded1c_100Thin,
    MPLUSRounded1c_300Light,
    MPlusRounded400,
    MPlusRounded500,
    MPlusRounded700,
    MPlusRounded800,
    MPlusRounded900,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
      void restoreWindowBackground();
    }
  }, [fontsLoaded]);

  // Always mount Providers (including PlayerProvider). Returning null while fonts
  // load can let Expo Router render tab layouts/MiniPlayer without context.
  return (
    <Providers>
      {fontsLoaded ? <RootLayoutNav /> : null}
    </Providers>
  );
}
function NetworkQuerySyncGate({ children }: { children: React.ReactNode }) {
  useNetworkQuerySync();
  return <>{children}</>;
}

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <KeyboardProvider>
      <ThemeProviderCustom>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={homeCatalogPersistOptions}
        >
          <NetworkProvider>
            <NetworkQuerySyncGate>
              <PlayerProvider>
                <Provider>
                  <AppConfigProvider>
                    <AuthProvider>
                      <GuestProvider>
                        <GuestListeningGuard>
                          <NotificationProvider>
                            <PresenceProvider>
                              <FavoritesSyncProvider>
                                <HistorySyncProvider>
                                  <RecentsSyncProvider>
                                    <NearbySessionProvider>
                                      {children}
                                      {/* → one layer over every screen, the full player too; touches pass through */}
                                      <Snowfall />
                                      <MiniPlayerRootLayer />
                                      <AppToast />
                                      <GuestLimitDialog />
                                      <GuestListeningLimitDialog />
                                    </NearbySessionProvider>
                                  </RecentsSyncProvider>
                                </HistorySyncProvider>
                              </FavoritesSyncProvider>
                            </PresenceProvider>
                          </NotificationProvider>
                        </GuestListeningGuard>
                      </GuestProvider>
                    </AuthProvider>
                  </AppConfigProvider>
                </Provider>
              </PlayerProvider>
            </NetworkQuerySyncGate>
          </NetworkProvider>
        </PersistQueryClientProvider>
      </ThemeProviderCustom>
    </KeyboardProvider>
  );
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { theme } = useThemeController();

  return (
    <ThemeProvider value={theme === "dark" ? DarkTheme : DefaultTheme}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="entry" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="auth"
          options={{
            animation: "fade",
            animationDuration: 200,
          }}
        />
        <Stack.Screen
          name="player"
          options={{ animation: "slide_from_bottom", headerShown: false }}
        />
        <Stack.Screen name="taste" options={{ animation: "slide_from_right" }} />
      </Stack>
      {/* Mounted once here (never per screen), so the recap popup can't stack. */}
      <RecapPromoGate />
    </ThemeProvider>
  );
}
