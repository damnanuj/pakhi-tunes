import { StyleSheet, View } from "react-native";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import ArtworkTile from "../../components/ArtworkTile";
import GlassCard from "../../components/GlassCard";
import type { RecapArtist } from "../../types/recap.types";
import { formatMinutes } from "../../utils/recapFormat";

/** Frosted card listing the #2 and #3 artists on the Top artist slide. */
export default function RunnersUpCard({ artists }: { artists: RecapArtist[] }) {
  return (
    <GlassCard style={styles.card}>
      {artists.map((artist, i) => (
        <View key={artist.name} style={styles.row}>
          <MyText
            weight="900"
            fontSize={moderateScale(15)}
            color={themeColors.dark.onSurface}
            style={[styles.rank, { width: moderateScale(28) }]}
          >
            #{i + 2}
          </MyText>
          <ArtworkTile uri={artist.imageUrl} title={artist.name} size={moderateScale(36)} round />
          <MyText
            weight="800"
            fontSize={moderateScale(15)}
            color={themeColors.dark.onSurface}
            numberOfLines={1}
            style={styles.name}
          >
            {artist.name}
          </MyText>
          <MyText
            weight="700"
            fontSize={moderateScale(12)}
            color={themeColors.dark.onSurface}
            style={styles.minutes}
          >
            {formatMinutes(artist.minutes)}
          </MyText>
        </View>
      ))}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 6,
  },
  rank: { opacity: 0.6 },
  name: { flex: 1 },
  minutes: { opacity: 0.6, fontVariant: ["tabular-nums"] },
});
