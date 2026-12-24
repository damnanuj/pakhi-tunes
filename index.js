import { AppRegistry } from "react-native";
import TrackPlayer from "react-native-track-player";
import { PlaybackService } from "./service";
import AppRestartGate from "./src/features/AppConfig/components/AppRestartGate";

TrackPlayer.registerPlaybackService(() => PlaybackService);

// Lets an over-the-air restart close every screen first, see restartApp.ts.
AppRegistry.setWrapperComponentProvider(() => AppRestartGate);

// FCM background handler must be registered at the top level (outside React).
// System still displays the notification; this keeps the JS runtime awake briefly.
try {
  const {
    getMessaging,
    setBackgroundMessageHandler,
  } = require("@react-native-firebase/messaging");
  setBackgroundMessageHandler(getMessaging(), async () => {
    // No-op: display is handled by FCM notification payload.
    // Deep-link routing happens on notification open via onNotificationOpenedApp /
    // getInitialNotification in NotificationProvider.
  });
} catch (error) {
  console.warn("[notifications] Failed to register background handler", error);
}

try {
  const {
    registerNotificationBackgroundHandler,
  } = require("./src/features/notifications/utils/systemNotification");
  registerNotificationBackgroundHandler();
} catch (error) {
  console.warn("[notifications] Failed to register notification press handler", error);
}

import "expo-router/entry";
