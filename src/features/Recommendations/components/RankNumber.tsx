import Svg, { Text as SvgText } from "react-native-svg";
import themeColors from "src/utils/theme/colors";
import { RANK_LAYOUT } from "../utils/rowLayout";

const { cover: HEIGHT, first: FIRST, rest: REST } = RANK_LAYOUT;
const DIGIT_EM = 0.66; // → every digit of the font is 0.66em wide

/** → number one is huge, all the others are small */
const sizeOf = (rank: number) => (rank === 1 ? FIRST : REST);

/** → how far the cover sits from the card's left edge: the number's width minus the part behind the cover */
export function rankOffset(rank: number) {
  const { digit, digitStep, overlap } = sizeOf(rank);
  return digit + digitStep * (String(rank).length - 1) - overlap;
}

/** The outlined number of a trending song, partly hidden behind its cover and level with its bottom edge. */
export default function RankNumber({ rank, color }: { rank: number; color: string }) {
  const { digit: width, digitStep, overlap, stroke } = sizeOf(rank);

  return (
    <Svg width={rankOffset(rank) + overlap} height={HEIGHT}>
      {String(rank)
        .split("")
        .map((digit, i) => (
          <SvgText
            key={i}
            // → digits overlap a little, so "10" stays one shape and not too wide
            x={digitStep * i + width / 2}
            y={HEIGHT - stroke * 2}
            textAnchor="middle"
            fontFamily="MPlusRounded900"
            fontSize={width / DIGIT_EM}
            fill={themeColors.dark.background}
            stroke={color}
            strokeWidth={stroke}
          >
            {digit}
          </SvgText>
        ))}
    </Svg>
  );
}
