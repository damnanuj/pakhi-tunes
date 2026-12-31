import "./src/web/phoneStyles";
import "./src/web/phoneFrame";
import "./src/web/tamaguiSettings";
import "./src/web/interactions";
import TrackPlayer from "react-native-track-player";
import { PlaybackService } from "./service";

TrackPlayer.registerPlaybackService(() => PlaybackService);

import "expo-router/entry";
