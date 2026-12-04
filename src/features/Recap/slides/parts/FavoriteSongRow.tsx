import { StyleSheet, View } from "react-native";
import { Heart } from "@tamagui/lucide-icons";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import ArtworkTile from "../../components/ArtworkTile";
import GlassCard from "../../components/GlassCard";
import type { RecapSong } from "../../types/recap.types";

/** Frosted row on the Top artist slide: the user's most played song by them. */
export default function FavoriteSongRow({ song, iconSize }: { song: RecapSong; iconSize: number }) {
  return (
    <GlassCard style={styles.row}>
      <ArtworkTile uri={song.artworkUrl} title={song.title} size={moderateScale(40)} radius={10} />
      <View style={styles.text}>
        <MyText
          weight="600"
          fontSize={moderateScale(11)}
          color={themeColors.dark.onSurface}
          style={styles.kicker}
        >
          Your fave by them
        </MyText>
        <MyText
          weight="800"
          fontSize={moderateScale(16)}
          color={themeColors.dark.onSurface}
          numberOfLines={1}
        >
          {song.title}
        </MyText>
      </View>
      <Heart size={iconSize} color={themeColors.dark.accent} fill={themeColors.dark.accent} />
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 20,
  },
  text: { flex: 1, minWidth: 0 },
  kicker: { opacity: 0.65 },
});
