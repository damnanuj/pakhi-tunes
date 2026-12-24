import { memo } from "react";
import { Image, Pressable, View } from "react-native";
import { Check, Music, User } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, verticalScale } from "src/utils/functions/dimensions";

type Props = {
  name: string;
  subtitle?: string;
  imageUrl: string;
  /** Artists are round, albums and playlists are square. */
  round?: boolean;
  selected: boolean;
  onPress: () => void;
};

function TasteOptionCard({ name, subtitle, imageUrl, round, selected, onPress }: Props) {
  const { accent, onAccent, onSurface, textMuted, surface } = themeColors.dark;
  const radius = round ? 999 : moderateScale(12);
  const FallbackIcon = round ? User : Music;

  return (
    <Pressable onPress={onPress} style={{ flex: 1, alignItems: "center" }}>
      {({ pressed }) => (
        <>
          <View
            style={{
              width: "100%",
              aspectRatio: 1,
              borderRadius: radius,
              borderWidth: 2,
              borderColor: selected ? accent : "transparent",
              padding: moderateScale(3),
              opacity: pressed ? 0.8 : 1,
            }}
          >
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={{ width: "100%", height: "100%", borderRadius: radius, backgroundColor: surface }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  flex: 1,
                  borderRadius: radius,
                  backgroundColor: surface,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FallbackIcon size={moderateScale(32)} color={textMuted} />
              </View>
            )}
            {selected ? (
              <View
                style={{
                  position: "absolute",
                  right: moderateScale(2),
                  bottom: moderateScale(2),
                  width: moderateScale(24),
                  height: moderateScale(24),
                  borderRadius: moderateScale(12),
                  backgroundColor: accent,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Check size={moderateScale(14)} color={onAccent} />
              </View>
            ) : null}
          </View>
          <MyText
            mt={verticalScale(6)}
            fontSize={moderateScale(12)}
            weight="700"
            color={selected ? accent : onSurface}
            numberOfLines={1}
            textAlign="center"
          >
            {name}
          </MyText>
          {subtitle ? (
            <MyText fontSize={moderateScale(11)} color={textMuted} numberOfLines={1} textAlign="center">
              {subtitle}
            </MyText>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

export default memo(TasteOptionCard);
