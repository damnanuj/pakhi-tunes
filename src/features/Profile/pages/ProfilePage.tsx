import React, { useRef, useState } from "react";
import { ScrollView } from "react-native";
import { YStack } from "tamagui";
import { useRouter } from "expo-router";
import {
  scale,
  verticalScale,
} from "src/utils/functions/dimensions";
import themeColors from "src/utils/theme/colors";
import ConfirmDialog from "src/components/ConfirmDialog";
import ScreenHeader from "src/components/ScreenHeader";
import { useScrollBottomInset } from "src/hooks";
import { useAuth } from "src/features/auth/hooks/useAuth";
import { logOut } from "src/features/auth/services/logout.service";
import { appToast } from "src/components/toast/appToastHelpers";
import GuestProfileSection from "../components/GuestProfileSection";
import AuthenticatedProfileSection from "../components/AuthenticatedProfileSection";
import ProfileLibraryShortcuts from "../components/ProfileLibraryShortcuts";
import ProfileMenu from "../components/ProfileMenu";
import ProfileCreatorFooter from "../components/ProfileCreatorFooter";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const scrollBottomPadding = useScrollBottomInset({
    includeTabBar: true,
    extra: verticalScale(32),
  });

  const handleLoginPress = () => {
    router.push({
      pathname: "/auth",
      params: { mode: "signin", redirect: "/(tabs)/profile" },
    });
  };

  const handleLogoutPress = () => {
    setShowLogoutConfirm(true);
  };

  const handleLogoutConfirm = async () => {
    const displayName = user?.name ?? "Guest";
    await logOut();
    appToast.loggedOut(displayName);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <ScreenHeader title="My profile" showBack={false} />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: scale(20),
          paddingBottom: scrollBottomPadding,
        }}
      >
        {isAuthenticated && user ? (
          <AuthenticatedProfileSection user={user} />
        ) : (
          <GuestProfileSection onLoginPress={handleLoginPress} />
        )}

        <ProfileLibraryShortcuts />

        <ProfileMenu
          isAuthenticated={isAuthenticated}
          onLogoutPress={handleLogoutPress}
        />

        <ProfileCreatorFooter />
      </ScrollView>

      <ConfirmDialog
        open={showLogoutConfirm}
        onOpenChange={setShowLogoutConfirm}
        title="Log out?"
        message="Are you sure you want to log out of your account?"
        confirmLabel="Log out"
        cancelLabel="Cancel"
        onConfirm={handleLogoutConfirm}
      />
    </YStack>
  );
}
