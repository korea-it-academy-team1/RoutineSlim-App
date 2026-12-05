import type { TextStyle } from 'react-native';

/**
 * Pretendard 굵기별 글꼴 이름 (src/app/_layout.tsx 의 useFonts 에서 등록).
 * Android 는 커스텀 글꼴에 fontWeight 를 주면 굵기가 무시되거나 시스템 글꼴로 돌아가서,
 * 굵기는 fontWeight 대신 글꼴 이름으로 고른다.
 */
export const fonts = {
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semibold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
} as const;

const WEIGHT_TO_FONT: Record<string, string> = {
  '400': fonts.regular,
  '500': fonts.medium,
  '600': fonts.semibold,
  '700': fonts.bold,
};

/** { fontSize, fontWeight } 토큰 → { fontSize, fontFamily } */
function withFont<T extends Record<string, TextStyle>>(styles: T): { [K in keyof T]: TextStyle } {
  return Object.fromEntries(
    Object.entries(styles).map(([key, { fontWeight = '400', ...rest }]) => [
      key,
      { ...rest, fontFamily: WEIGHT_TO_FONT[String(fontWeight)] ?? fonts.regular },
    ]),
  ) as { [K in keyof T]: TextStyle };
}

// Figma 텍스트 스타일 (글꼴은 Pretendard)
const baseTypography = {
  display: { fontSize: 29, fontWeight: '700', lineHeight: 35 },
  button: { fontSize: 17, fontWeight: '700' },
  input: { fontSize: 15, fontWeight: '400' },
  amount: { fontSize: 15, fontWeight: '700' },
  titleSm: { fontSize: 14.5, fontWeight: '700' },
  body: { fontSize: 13.5, fontWeight: '400' },
  bodyBold: { fontSize: 13.5, fontWeight: '700' },
  caption: { fontSize: 13, fontWeight: '400', lineHeight: 19 },
  label: { fontSize: 13, fontWeight: '700' },
  small: { fontSize: 12, fontWeight: '400' },
  badge: { fontSize: 11.5, fontWeight: '700' },
  tiny: { fontSize: 11.5, fontWeight: '400' },
  social: { fontSize: 21, fontWeight: '700' },

  // 앱 메인(탭) 화면 계열 — Noto Sans KR, line-height 1.45
  pageTitle: { fontSize: 23, fontWeight: '700', lineHeight: 33 },
  sectionTitle: { fontSize: 17, fontWeight: '700', lineHeight: 25 },
  amountXL: { fontSize: 34, fontWeight: '700' },
  amountLg: { fontSize: 28, fontWeight: '700', lineHeight: 41 },
  amountMd: { fontSize: 22, fontWeight: '700', lineHeight: 32 },
  sheetTitle: { fontSize: 20, fontWeight: '700', lineHeight: 29 },
  listTitleLg: { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  postTitle: { fontSize: 15, fontWeight: '700', lineHeight: 22 },
  postDetailTitle: { fontSize: 23, fontWeight: '700', lineHeight: 33 },
  amountPerPerson: { fontSize: 25, fontWeight: '700', lineHeight: 36 },
  bodyRegular: { fontSize: 13, fontWeight: '400', lineHeight: 19 },
  formInput: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  chip: { fontSize: 9.5, fontWeight: '700', lineHeight: 12 },
  introTitle: { fontSize: 25, fontWeight: '700', lineHeight: 36 },
  uploadTitle: { fontSize: 16, fontWeight: '700', lineHeight: 23 },

  // 사용량 점검 계열 — line-height 1.4
  headline: { fontSize: 22, fontWeight: '700', lineHeight: 30 },
  lead: { fontSize: 15, fontWeight: '400', lineHeight: 21 },
  cardTitle: { fontSize: 15, fontWeight: '700', lineHeight: 21 },
  optionLabel: { fontSize: 14, fontWeight: '500', lineHeight: 20 },
  sectionTitleTight: { fontSize: 17, fontWeight: '700', lineHeight: 24 },
  body13: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  body13Medium: { fontSize: 13, fontWeight: '500', lineHeight: 18 },
  caption12: { fontSize: 12, fontWeight: '400', lineHeight: 17 },
  caption12Bold: { fontSize: 12, fontWeight: '700', lineHeight: 17 },
  axis: { fontSize: 11, fontWeight: '400', lineHeight: 15 },
  infoTitle: { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  infoBody: { fontSize: 13, fontWeight: '400', lineHeight: 20 },
  buttonMd: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  titleLg: { fontSize: 21, fontWeight: '700', lineHeight: 29 },
  body14: { fontSize: 14, fontWeight: '400', lineHeight: 21 },
  label14: { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  caption12Medium: { fontSize: 12, fontWeight: '500', lineHeight: 17 },
  savingsTotal: { fontSize: 20, fontWeight: '700', lineHeight: 28 },
  note: { fontSize: 12.5, fontWeight: '400', lineHeight: 19 },
  amount26: { fontSize: 26, fontWeight: '700', lineHeight: 36 },
  amount20Medium: { fontSize: 20, fontWeight: '500', lineHeight: 28 },
  body12_5: { fontSize: 12.5, fontWeight: '400', lineHeight: 18 },
  body13_5: { fontSize: 13.5, fontWeight: '400', lineHeight: 20 },
  body14Regular: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  diffSymbol: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  noticeText: { fontSize: 12.5, fontWeight: '400', lineHeight: 19 },

  // 온보딩
  onboardingTitle: { fontSize: 26, fontWeight: '700', lineHeight: 34, letterSpacing: -0.5 },
  onboardingBody: { fontSize: 15, fontWeight: '400', lineHeight: 24 },
  settingsTitle: { fontSize: 15, fontWeight: '700', lineHeight: 19 },
  profileName: { fontSize: 17, fontWeight: '700', lineHeight: 21 },
  bodySm: { fontSize: 12.5, fontWeight: '400', lineHeight: 16 },
  bodySmBold: { fontSize: 12.5, fontWeight: '700', lineHeight: 16 },
  monthTitle: { fontSize: 18, fontWeight: '700', lineHeight: 26 },
  day: { fontSize: 13, fontWeight: '400', lineHeight: 19 },
  listTitle: { fontSize: 13, fontWeight: '700', lineHeight: 19 },
  listAmount: { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  meta: { fontSize: 11, fontWeight: '400', lineHeight: 16 },
  metaBold: { fontSize: 11, fontWeight: '700', lineHeight: 16 },
  captionSm: { fontSize: 12, fontWeight: '400', lineHeight: 17 },
  captionSmBold: { fontSize: 12, fontWeight: '700', lineHeight: 17 },
  tabLabel: { fontSize: 10, fontWeight: '400', lineHeight: 14.5 },
  micro: { fontSize: 10, fontWeight: '400', lineHeight: 14.5 },
  amountSm: { fontSize: 19, fontWeight: '700' },
} satisfies Record<string, TextStyle>;

export const typography = withFont(baseTypography);
