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

/**
 * Numbers behind the trending covers: huge for number one, small for 2–10.
 * digit = width of one digit · digitStep = where the next one starts ("10") · overlap = part behind the cover
 */
export const RANK_LAYOUT = {
  cover: moderateScale(116),
  radius: moderateScale(12),
  gap: scale(12),
  titleGap: verticalScale(12),
  first: {
    digit: moderateScale(74),
    digitStep: moderateScale(56),
    overlap: moderateScale(20),
    stroke: moderateScale(2.5),
  },
  rest: {
    digit: moderateScale(42),
    digitStep: moderateScale(32),
    overlap: moderateScale(8),
    stroke: moderateScale(2),
  },
} as const;
