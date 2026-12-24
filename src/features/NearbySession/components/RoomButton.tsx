import { useState } from "react";
import { Pressable, type ViewStyle } from "react-native";
import type { Music } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";

const { accent, onAccent, onSurface, surface, borderSecondary } = themeColors.dark;

const TONES = {
  accent: { backgroundColor: accent, color: onAccent },
  danger: { backgroundColor: "#EF4444", color: onAccent },
  plain: { backgroundColor: surface, color: onSurface, borderWidth: 1, borderColor: borderSecondary },
};

const SIZES = {
  large: { text: 14, icon: 16, gap: 8, paddingVertical: 14, borderRadius: 14 },
  small: { text: 12, icon: 14, gap: 6, paddingVertical: 10, borderRadius: 12 },
};

type RoomButtonProps = {
  label: string;
  /** Shown while onPress is still working. */
  busyLabel?: string;
  onPress: () => unknown;
  icon?: typeof Music;
  tone?: keyof typeof TONES;
  size?: keyof typeof SIZES;
  disabled?: boolean;
  style?: ViewStyle;
};

/** A button that can't be pressed again until its work is done. */
export default function RoomButton({
  label,
  busyLabel = label,
  onPress,
  icon: Icon,
  tone = "accent",
  size = "large",
  disabled = false,
  style,
}: RoomButtonProps) {
  const [isBusy, setIsBusy] = useState(false);
  const { color, ...colors } = TONES[tone];
  const { text, icon, gap, paddingVertical, borderRadius } = SIZES[size];

  const handlePress = async () => {
    setIsBusy(true);
    try {
      await onPress();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Pressable
      onPress={() => void handlePress()}
      disabled={disabled || isBusy}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: scale(gap),
        paddingHorizontal: scale(14),
        paddingVertical: verticalScale(paddingVertical),
        borderRadius: moderateScale(borderRadius),
        opacity: disabled || isBusy ? 0.5 : 1,
        ...colors,
        ...style,
      }}
    >
      {Icon ? <Icon size={moderateScale(icon)} color={color} /> : null}
      <MyText fontSize={moderateScale(text)} weight="700" color={color} numberOfLines={1}>
        {isBusy ? busyLabel : label}
      </MyText>
    </Pressable>
  );
}
