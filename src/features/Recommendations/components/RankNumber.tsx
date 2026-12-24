import Svg, { Text as SvgText } from "react-native-svg";
import themeColors from "src/utils/theme/colors";
import { rankLayout } from "../utils/rowLayout";

const DIGIT_EM = 0.66; // → every digit of the font is 0.66em wide

/** → how far the cover sits from the number's left edge: the number's width minus the part behind the cover */
export function rankOffset(rank: number, isLarge: boolean) {
  const { digit, digitStep, overlap } = rankLayout(isLarge);
  return digit + digitStep * (String(rank).length - 1) - overlap;
}

/** The outlined number of a trending song, partly hidden behind its cover and level with its bottom edge. */
export default function RankNumber({ rank, isLarge, color }: { rank: number; isLarge: boolean; color: string }) {
  const { cover: height, digit: width, digitStep, overlap, stroke } = rankLayout(isLarge);

  return (
    <Svg width={rankOffset(rank, isLarge) + overlap} height={height}>
      {String(rank)
        .split("")
        .map((digit, i) => (
          <SvgText
            key={i}
            // → digits overlap a little, so "10" stays one shape and not too wide
            x={digitStep * i + width / 2}
            y={height - stroke * 2}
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
