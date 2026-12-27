import { useState, type ReactNode } from "react";
import { DoorOpen, Hash } from "@tamagui/lucide-icons";
import { Input, XStack, YStack } from "tamagui";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import { createRoom, joinByCode } from "../sync/roomActions";
import RejoinRoomCard from "./RejoinRoomCard";
import RoomBox from "./RoomBox";
import RoomButton from "./RoomButton";

const CODE_LENGTH = 4;

type LobbyBoxProps = { icon: typeof Hash; title: string; children: ReactNode };

function LobbyBox({ icon: Icon, title, children }: LobbyBoxProps) {
  return (
    <RoomBox>
      <XStack items="center" gap={scale(8)}>
        <Icon size={moderateScale(18)} color={themeColors.dark.accent} />
        <MyText fontSize={moderateScale(15)} weight="700" color={themeColors.dark.onSurface}>
          {title}
        </MyText>
      </XStack>
      {children}
    </RoomBox>
  );
}

/** Outside of a room: rejoin the last one, create one, or join with a code. */
export default function RoomLobby() {
  const [code, setCode] = useState("");

  const handleJoin = async () => {
    if (await joinByCode(code)) setCode("");
  };

  return (
    <YStack gap={verticalScale(20)}>
      <RejoinRoomCard />

      <LobbyBox icon={DoorOpen} title="Create a room">
        <MyText fontSize={moderateScale(13)} weight="500" color={themeColors.dark.textMuted}>
          Get a code to share. You can play a song after friends join.
        </MyText>
        <RoomButton label="Create Room" busyLabel="Creating…" onPress={createRoom} />
      </LobbyBox>

      <LobbyBox icon={Hash} title="Join with code">
        <Input
          value={code}
          onChangeText={(text) => setCode(text.replace(/\D/g, "").slice(0, CODE_LENGTH))}
          placeholder="0000"
          placeholderTextColor={themeColors.dark.textMuted}
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          fontSize={moderateScale(28)}
          fontWeight="800"
          letterSpacing={moderateScale(10)}
          color={themeColors.dark.onSurface}
          bg={themeColors.dark.surface}
          borderWidth={1}
          borderColor={themeColors.dark.borderSecondary}
          rounded={moderateScale(14)}
          height={verticalScale(56)}
          style={{ textAlign: "center" }}
        />
        <RoomButton
          label="Join Room"
          busyLabel="Joining…"
          onPress={handleJoin}
          disabled={code.length !== CODE_LENGTH}
        />
      </LobbyBox>
    </YStack>
  );
}
