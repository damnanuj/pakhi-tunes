import { View } from "react-native";
import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";
import SkeletonPlaceholder from "src/components/SkeletonPlaceholder";
import SongListItemSkeleton from "src/features/ArtistSongs/skeletons/SongListItemSkeleton";

const ROW_COUNT = 8;
/** → Songs, Albums, Artists, Playlists */
const TAB_WIDTHS = [scale(76), scale(82), scale(80), scale(90)];
const TAB_HEIGHT = moderateScale(20) + verticalScale(20);

/** Search results while loading: the tabs, then song rows, at their real sizes. */
export default function SearchPageSkeleton() {
  return (
    <View style={{ flex: 1, overflow: "hidden" }}>
      <View
        style={{
          flexDirection: "row",
          gap: scale(8),
          paddingHorizontal: scale(20),
          marginBottom: verticalScale(16),
        }}
      >
        {TAB_WIDTHS.map((width, index) => (
          <SkeletonPlaceholder key={index} width={width} height={TAB_HEIGHT} borderRadius={moderateScale(12)} />
        ))}
      </View>
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <SongListItemSkeleton key={index} />
      ))}
    </View>
  );
}
