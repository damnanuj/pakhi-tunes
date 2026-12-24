import Svg, { Text as SvgText } from "react-native-svg";
import themeColors from "src/utils/theme/colors";
import { RANK_LAYOUT } from "../utils/rowLayout";

const { cover: HEIGHT, overlap: OVERLAP, digit: DIGIT, digitStep: DIGIT_STEP, stroke: STROKE } = RANK_LAYOUT;
const FONT_SIZE = DIGIT / 0.66; // → every digit of the font is 0.66em wide

/** → how far the cover sits from the card's left edge: the number's width minus the part behind the cover */
export const rankOffset = (rank: number) => DIGIT + DIGIT_STEP * (String(rank).length - 1) - OVERLAP;

/** The huge outlined number of a trending song, partly hidden behind its cover. */
export default function RankNumber({ rank, color }: { rank: number; color: string }) {
  const digits = String(rank).split("");

  return (
    <Svg width={rankOffset(rank) + OVERLAP} height={HEIGHT}>
      {digits.map((digit, i) => (
        <SvgText
          key={i}
          // → digits overlap a little, so "10" stays one shape and not too wide
          x={DIGIT_STEP * i + DIGIT / 2}
          y={HEIGHT - STROKE * 2}
          textAnchor="middle"
          fontFamily="MPlusRounded900"
          fontSize={FONT_SIZE}
          fill={themeColors.dark.background}
          stroke={color}
          strokeWidth={STROKE}
        >
          {digit}
        </SvgText>
      ))}
    </Svg>
  );
}
