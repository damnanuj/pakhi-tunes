import { moderateScale, scale, SCREEN_WIDTH, verticalScale } from "src/utils/functions/dimensions";

/** Sizes shared by the Home rows and their skeletons, so loading looks exactly like the cards. */

export const ROW_SIDE = scale(20);

export const BECAUSE_LAYOUT = {
  bannerRadius: moderateScale(18),
  bannerPadding: scale(14),
  seedCover: moderateScale(72),
  playSize: moderateScale(44),
  // → smaller than the mix cards on purpose, so the two rows never look alike
  card: scale(96),
  cardRadius: moderateScale(12),
  gap: scale(12),
  railTop: verticalScale(14),
} as const;

export const RELEASE_LAYOUT = {
  width: scale(280),
  height: moderateScale(112),
  gap: scale(12),
  radius: moderateScale(14),
  avatar: moderateScale(22),
  titleGap: verticalScale(14),
} as const;

export const TRENDING_LAYOUT = {
  cover: moderateScale(132),
  gap: scale(14),
  titleGap: verticalScale(12),
} as const;

// → whole numbers, so the 2×2 grid never wraps early because of rounding
const PODIUM_GAP = Math.round(scale(8));
const PODIUM_BLOCK_GAP = Math.round(scale(12));
/** → how much of the next five shows at the screen's edge */
const PODIUM_PEEK = scale(18);
// → big = 2 small + gap, so one block is 4 small covers and 3 gaps wide
const PODIUM_SMALL = Math.floor(
  (SCREEN_WIDTH - ROW_SIDE - PODIUM_BLOCK_GAP - PODIUM_PEEK - PODIUM_GAP * 3) / 4
);

export const PODIUM_LAYOUT = {
  small: PODIUM_SMALL,
  big: PODIUM_SMALL * 2 + PODIUM_GAP,
  gap: PODIUM_GAP,
  blockGap: PODIUM_BLOCK_GAP,
  blockWidth: PODIUM_SMALL * 4 + PODIUM_GAP * 3,
  bigRadius: moderateScale(16),
  smallRadius: moderateScale(10),
  titleGap: verticalScale(12),
} as const;
