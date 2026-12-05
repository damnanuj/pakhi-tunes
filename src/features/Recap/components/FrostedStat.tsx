import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import GlassCard from "./GlassCard";

const SIZES = {
  /** Minutes slide: a little taller, value shrinks to fit, two-line label. */
  regular: { valueSize: 24, valueGap: 10, labelLines: 2, fitValue: true },
  /** Top artist slide: tighter. */
  compact: { valueSize: 20, valueGap: 8, labelLines: 1, fitValue: false },
} as const;

/** Small frosted card: icon, big value, small label. */
export default function FrostedStat({
  icon,
  value,
  label,
  size = "regular",
}: {
  icon: ReactNode;
  value: string;
  label: string;
  size?: keyof typeof SIZES;
}) {
  const s = SIZES[size];
  return (
    <GlassCard style={size === "regular" ? styles.regular : styles.compact}>
      {icon}
      <MyText
        weight="900"
        fontSize={moderateScale(s.valueSize)}
        color={themeColors.dark.onSurface}
        numberOfLines={1}
        adjustsFontSizeToFit={s.fitValue}
        style={{ marginTop: s.valueGap, fontVariant: ["tabular-nums"] }}
      >
        {value}
      </MyText>
      <MyText
        weight="600"
        fontSize={moderateScale(11)}
        color={themeColors.dark.onSurface}
        numberOfLines={s.labelLines}
        style={styles.label}
      >
        {label}
      </MyText>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  regular: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    borderRadius: 20,
  },
  compact: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 20,
  },
  label: { opacity: 0.65 },
});
