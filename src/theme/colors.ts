// Figma '루틴슬림' 디자인 기준 색상 토큰
export const colors = {
  primary: '#5B5BD6',
  primarySoft: '#EEEEFC',
  white: '#FFFFFF',
  background: '#FFFFFF',
  backgroundMuted: '#F5F6FA',

  textPrimary: '#1B1D2A',
  textSecondary: '#6B7088',
  textLabel: '#4A4E63',
  textMuted: '#8A8FA3',
  textPlaceholder: '#B3B7C8',

  // 앱 메인(탭) 화면 계열
  textTitle: '#202333',
  textSubtle: '#73788B',
  textDisabled: '#A5AABB',
  iconInactive: '#A5AABB',
  divider: '#E7E9F0',
  sunday: '#E44848',
  renewalSecondary: '#E993AF',

  border: '#E8EAF3',

  scrim: 'rgba(23, 26, 51, 0.35)',
  segmentBackground: '#E9EBF3',
  textBody: '#4B4F5E',
  textAxis: '#8A8E9E',
  borderStrong: '#DDDFE7',
  primaryStrong: '#3D3DB8',
  usageEmpty: '#E4E6EE',
  danger: '#B4322B',
  dangerSoft: '#FDECEA',
  dangerSoftPressed: '#F9DCD8',
  infoTitle: '#24252D',
  infoBody: '#3B3D52',
  textOptionSub: '#5B5F70',

  // 정리 전후 비교 (diff)
  diffRemovedBg: '#FDF0EF',
  diffRemovedBorder: '#F3DCDA',
  diffRemovedGutter: '#F9E1DF',
  diffChanged: '#9A4D00',
  diffChangedBg: '#FFF6EC',
  diffChangedBorder: '#F5E3CC',
  diffChangedGutter: '#FCEBD6',
  diffUnchangedGutter: '#F7F8FA',
  diffUnchangedSymbol: '#9A9DAB',
  barSaved: '#F5C9C5',
  barBefore: '#D3D5DE',
  barNone: '#ECEDF2',

  // 온보딩 일러스트
  receiptLine: '#D3D5DE',
  pageDotInactive: '#D5D8E8',
  savingBadge: '#BFF5D8',
  savingBadgeText: '#0B6B43',
  dividerOnPrimary: 'rgba(255, 255, 255, 0.25)',
  warning: '#8A4A00',
  warningSoft: '#FFF4E5',
  gridLine: '#EFF0F6',
  textOutside: '#C9CCDA',
  reportOnPrimary: '#DADBFA',

  positive: '#24856C',
  positiveSoft: '#EAF6F0',

  // 구독 카테고리 (통계 차트·범례). 순서·색은 엔티티 고정
  categoryOtt: '#5B5BD6',
  categoryMusic: '#1F9470',
  categoryCloud: '#2F7DE1',
  categoryShopping: '#D4537F',


  heroGradientStart: '#F1F2FE',
  heroGradientEnd: '#DCDDF9',

  success: '#1FA971',
  successSurface: '#EAF7F1',
  successBorder: '#D3EFE1',
  successIconBorder: '#CBEBDB',

  // 지갑·카드 리디자인 — 버튼
  ink: '#24252D', // 주 버튼, FAB (흰 글자 대비 15.2:1)
  inkPressed: '#15161C',
  surfaceButton: '#F0F0F4', // 보조 버튼
  surfaceButtonPressed: '#E4E5EA',
  buttonDisabled: '#E4E5EA',
  buttonDisabledText: '#8A8EA0',

  // 지갑 카드 (홈 요약 카드, 온보딩 일러스트)
  walletTop: '#34353F',
  walletBottom: '#2A2B33',
  walletStitch: 'rgba(255, 255, 255, 0.22)',
  onWallet: 'rgba(255, 255, 255, 0.72)',
  onWalletMuted: 'rgba(255, 255, 255, 0.5)',
  onWalletChip: 'rgba(255, 255, 255, 0.12)',
  /** 지갑 카드 위 진행 막대 (예산): 여유 / 주의 / 초과 */
  walletBarOk: '#5ED3A6',
  walletBarWarn: '#F5B544',
  walletBarOver: '#FF8A80',
  /** 지갑 카드 위 막대의 빈 칸 */
  walletTrack: 'rgba(255, 255, 255, 0.14)',
  slotStitch: 'rgba(27, 29, 42, 0.24)',
  cardChip: '#C9AE72', // 카드 IC 칩

  // 하단 탭 — 선택된 탭 라벨 색(흰 배경 대비 4.5:1 이상)과 아이콘 뒤 알약 색. 아이콘 색은 SVG 안에 있다
  tabSubscriptions: '#5B5BD6',
  tabSubscriptionsTint: '#E6E6FA',
  tabCalendar: '#B4541C',
  tabCalendarTint: '#FDE9DC',
  tabStats: '#17765A',
  tabStatsTint: '#DDF3EA',
  tabCommunity: '#1F65C2',
  tabCommunityTint: '#DEEBFB',
  tabMy: '#B03A64',
  tabMyTint: '#FBE3EC',

  naver: '#03C75A',
  kakao: '#FEE500',
  google: '#4285F4',
} as const;

export type ColorToken = keyof typeof colors;
