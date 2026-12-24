import { memo } from "react";
import { Pressable } from "react-native";
import { Check } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

/** → pill used for languages and moods */
function TasteChip({ label, selected, onPress }: Props) {
  const { accent, onAccent, onSurface, surfaceSecondary, borderSecondary } = themeColors.dark;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: scale(6),
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        borderRadius: moderateScale(22),
        borderWidth: 1,
        borderColor: selected ? accent : borderSecondary,
        backgroundColor: selected ? accent : surfaceSecondary,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      {selected ? <Check size={moderateScale(14)} color={onAccent} /> : null}
      <MyText fontSize={moderateScale(14)} weight="700" color={selected ? onAccent : onSurface}>
        {label}
      </MyText>
    </Pressable>
  );
}

export default memo(TasteChip);
