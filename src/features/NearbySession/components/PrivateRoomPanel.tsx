import { ScrollView } from "react-native";
import MyText from "src/components/MyText";
import { useRefreshable } from "src/hooks";
import themeColors from "src/utils/theme/colors";
import { scale, verticalScale } from "src/utils/functions/dimensions";
import { useNearbySessionStore } from "../store/nearbySessionStore";
import { resyncRoom } from "../sync/roomSync";
import HostRoom from "./HostRoom";
import ListenerRoom from "./ListenerRoom";
import RoomLobby from "./RoomLobby";

/** The "Room" tab. */
export default function PrivateRoomPanel({ bottomPadding }: { bottomPadding: number }) {
  const role = useNearbySessionStore((s) => s.role);
  const session = useNearbySessionStore((s) => s.activeSession);
  const { refreshControl } = useRefreshable({ onRefresh: resyncRoom });
  // → a nearby session belongs to the other tab
  const room = session?.roomCode ? session : null;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingHorizontal: scale(20),
        paddingBottom: bottomPadding,
        gap: verticalScale(20),
      }}
      refreshControl={refreshControl}
    >
      <MyText
        fontSize={scale(14)}
        weight="500"
        color={themeColors.dark.textMuted}
        textAlign="center"
      >
        Create a room, share the code, then play any song together in sync.
      </MyText>

      {room && role === "host" ? <HostRoom room={room} /> : null}
      {room && role === "listener" ? <ListenerRoom room={room} /> : null}
      {!room ? <RoomLobby /> : null}
    </ScrollView>
  );
}
