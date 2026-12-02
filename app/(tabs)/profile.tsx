import { YStack } from "tamagui";
import DeferredScreen from "src/components/DeferredScreen";
import ScreenHeader from "src/components/ScreenHeader";
import ProfilePage from "src/features/Profile/pages/ProfilePage";
import ProfilePageSkeleton from "src/features/Profile/skeletons/ProfilePageSkeleton";
import themeColors from "src/utils/theme/colors";

function ProfileFallback() {
  return (
    <YStack flex={1} bg={themeColors.dark.background}>
      <ScreenHeader title="My profile" showBack={false} />
      <ProfilePageSkeleton />
    </YStack>
  );
}

export default function ProfileScreen() {
  return (
    <DeferredScreen fallback={<ProfileFallback />}>
      <ProfilePage />
    </DeferredScreen>
  );
}
