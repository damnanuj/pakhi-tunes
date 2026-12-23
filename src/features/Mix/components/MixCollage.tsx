import { Image, View } from "react-native";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import { getSongCoverUrl } from "src/utils/functions/songImage";
import type { ArtistSong } from "src/types/artistSongs.types";

type Props = {
  songs: ArtistSong[];
  size: number;
  quality?: "150x150" | "500x500";
};

/** 2×2 covers of the first songs with different artwork (one cover if that's all there is). */
export default function MixCollage({ songs, size, quality = "150x150" }: Props) {
  const covers = [...new Set(songs.map((song) => getSongCoverUrl(song.image, quality)).filter(Boolean))];
  const tiles = covers.length >= 4 ? covers.slice(0, 4) : covers.slice(0, 1);
  const tileSize = tiles.length === 4 ? size / 2 : size;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: moderateScale(10),
        overflow: "hidden",
        flexDirection: "row",
        flexWrap: "wrap",
        backgroundColor: themeColors.dark.surfaceSecondary,
      }}
    >
      {tiles.map((uri) => (
        <Image key={uri} source={{ uri }} style={{ width: tileSize, height: tileSize }} resizeMode="cover" />
      ))}
    </View>
  );
}
