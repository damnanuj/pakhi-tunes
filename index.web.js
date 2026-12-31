import "./src/web/phoneStyles";
import "./src/web/phoneFrame";
import "./src/web/tamaguiSettings";
import "./src/web/interactions";
import "./src/web/failedSong";
import "./src/web/restorePlayer";
import "./src/web/backButton";
import TrackPlayer from "react-native-track-player";
import { PlaybackService } from "./service";

TrackPlayer.registerPlaybackService(() => PlaybackService);

import "expo-router/entry";
