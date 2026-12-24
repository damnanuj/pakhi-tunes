import { moderateScale, scale, verticalScale } from "src/utils/functions/dimensions";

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

const PODIUM_ROW_GAP = moderateScale(8);
const PODIUM_SMALL = moderateScale(72);

/** Trending songs: the first and last are large, the others stand between them in two rows of small covers. */
export const PODIUM_LAYOUT = {
  rowGap: PODIUM_ROW_GAP,
  columnGap: scale(10),
  titleGap: verticalScale(12),
} as const;

/**
 * Cover and number of one song. The number stands left of the cover, partly behind it.
 * digit = width of one digit · digitStep = where the next one starts ("10") · overlap = part behind the cover
 */
const LARGE_RANK = {
  // → as tall as the two small rows beside it
  cover: PODIUM_SMALL * 2 + PODIUM_ROW_GAP,
  radius: moderateScale(16),
  digit: moderateScale(80),
  digitStep: moderateScale(60),
  overlap: moderateScale(28),
  stroke: moderateScale(2.5),
} as const;

const SMALL_RANK = {
  cover: PODIUM_SMALL,
  radius: moderateScale(10),
  digit: moderateScale(36),
  digitStep: moderateScale(27),
  overlap: moderateScale(8),
  stroke: moderateScale(1.8),
} as const;

export const rankLayout = (isLarge: boolean) => (isLarge ? LARGE_RANK : SMALL_RANK);
