import { StyleSheet, View } from "react-native";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import BrandLockup from "../../components/BrandLockup";
import GlassCard from "../../components/GlassCard";
import { formatCount } from "../../utils/recapFormat";

type FinaleCardProps = {
  year: number;
  totalMinutes: number;
  topArtist?: string;
  topSong?: string;
  personalityName: string;
  personalityEmoji: string;
  /** Font size of the minutes number. */
  heroSize: number;
};

function Label({ children }: { children: string }) {
  return (
    <MyText
      weight="700"
      fontSize={moderateScale(10)}
      color={themeColors.dark.textMuted}
      style={{ letterSpacing: moderateScale(1.5), textTransform: "uppercase" }}
    >
      {children}
    </MyText>
  );
}

function GridStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.gridCell}>
      <Label>{label}</Label>
      <MyText
        weight="800"
        fontSize={moderateScale(16)}
        color={themeColors.dark.onSurface}
        numberOfLines={2}
        style={{ marginTop: 4 }}
      >
        {value}
      </MyText>
    </View>
  );
}

/** The frosted summary card on the last slide. */
export default function FinaleCard({
  year,
  totalMinutes,
  topArtist,
  topSong,
  personalityName,
  personalityEmoji,
  heroSize,
}: FinaleCardProps) {
  return (
    <GlassCard style={styles.card}>
      {/* Header */}
      <View style={styles.headerRow}>
        <BrandLockup fontSize={20} />
        <View style={styles.recapTag}>
          <MyText
            weight="800"
            fontSize={moderateScale(10)}
            color={themeColors.dark.onSurface}
            style={{ letterSpacing: moderateScale(1.5) }}
          >
            RECAP
          </MyText>
        </View>
      </View>

      <MyText
        weight="900"
        fontSize={moderateScale(34)}
        color={themeColors.dark.onSurface}
        style={{ marginTop: 6, lineHeight: moderateScale(40) }}
      >
        My{" "}
        <MyText weight="900" fontSize={moderateScale(34)} color={themeColors.dark.accent}>
          {year}
        </MyText>
      </MyText>

      <View style={styles.accentBar} />

      {/* Hero stat */}
      <MyText
        weight="900"
        fontSize={heroSize}
        color={themeColors.dark.onSurface}
        style={{
          lineHeight: heroSize * 1.1,
          includeFontPadding: false,
          fontVariant: ["tabular-nums"],
        }}
      >
        {formatCount(totalMinutes)}
      </MyText>
      <Label>Minutes listened</Label>

      {/* Two-column stats */}
      <View style={styles.grid}>
        {topArtist ? <GridStat label="Top artist" value={topArtist} /> : null}
        {topSong ? <GridStat label="Top song" value={topSong} /> : null}
      </View>

      {/* Listener type */}
      <View style={styles.typeRow}>
        <View style={styles.emojiBubble}>
          <MyText fontSize={moderateScale(20)}>{personalityEmoji}</MyText>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Label>Listener type</Label>
          <MyText
            weight="800"
            fontSize={moderateScale(16)}
            color={themeColors.dark.onSurface}
            numberOfLines={1}
            style={{ marginTop: 2 }}
          >
            {personalityName}
          </MyText>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <MyText weight="700" fontSize={moderateScale(12)} color={themeColors.dark.textMuted}>
          ₹0 paid · 0 ads heard
        </MyText>
        <View style={styles.footerDot} />
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 18,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  recapTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  accentBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: themeColors.dark.accent,
    marginTop: 14,
    marginBottom: 16,
  },
  grid: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.14)",
  },
  gridCell: {
    flex: 1,
    minWidth: 0,
  },
  typeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  emojiBubble: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.14)",
    borderStyle: "dashed",
  },
  footerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: themeColors.dark.accent,
  },
});
