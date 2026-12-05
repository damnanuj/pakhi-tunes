import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import MyText from "src/components/MyText";
import themeColors from "src/utils/theme/colors";
import { moderateScale } from "src/utils/functions/dimensions";
import SlideScaffold from "../components/SlideScaffold";
import { useSlideMetrics } from "../hooks/useSlideMetrics";
import { FINALE_ACTIONS_HEIGHT } from "./constants";
import FinaleActions from "./parts/FinaleActions";
import FinaleCard from "./parts/FinaleCard";

type FinaleSlideProps = {
  year: number;
  totalMinutes: number;
  topArtist?: string;
  topSong?: string;
  personalityName: string;
  personalityEmoji: string;
  onReplay: () => void;
};

export default function FinaleSlide({ onReplay, ...card }: FinaleSlideProps) {
  const { width, height, short } = useSlideMetrics();
  const cardWidth = Math.min(short * 0.82, 360);
  const heroSize = Math.min(short * 0.14, 64);

  return (
    // Faint glows behind the card so the frosted glass reads.
    <SlideScaffold
      glows={[
        { size: short * 0.75, top: height * 0.18, left: -short * 0.25, opacity: 0.09 },
        { size: short * 0.65, top: height * 0.45, left: width - short * 0.45, opacity: 0.07, delay: 1200 },
      ]}
      justify="center"
      paddingTop={56}
      paddingBottom={FINALE_ACTIONS_HEIGHT}
      overlay={<FinaleActions onReplay={onReplay} />}
    >
      <Animated.View
        entering={ZoomIn.delay(150).springify().damping(14)}
        style={{ width: cardWidth }}
      >
        <FinaleCard {...card} heroSize={heroSize} />
      </Animated.View>

      <Animated.View entering={FadeIn.delay(900).duration(600)}>
        <MyText
          weight="800"
          fontSize={moderateScale(18)}
          color={themeColors.dark.onSurface}
          textAlign="center"
          style={{ marginTop: 24 }}
        >
          {card.year} sorted. Same time next year? 😏
        </MyText>
      </Animated.View>
    </SlideScaffold>
  );
}
