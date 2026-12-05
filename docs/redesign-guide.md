# 리디자인 적용 가이드 (온보딩 · 버튼 · 홈 탭)

시안: https://claude.ai/artifact/7smWFP7ZjfcBwLMFPBffvY (온보딩 4장, 홈, 버튼 시스템)

방향은 **지갑·카드**. 주 버튼은 지갑 가죽색(짙은 회색), 브랜드 보라는 선택·D-day·진행 점에만 쓴다.
화면 배경은 **지금 그대로 단색**(`colors.backgroundMuted`)을 유지한다 — 그라데이션·점 무늬 배경은 원복하기로 했다.

## 진행 순서

| 순서 | 할 일 | 파일 | 영향 범위 |
|---|---|---|---|
| 1 | 색·그림자 토큰 추가 | `src/theme/colors.ts`, `src/theme/shadows.ts` | 없음 (추가만) |
| 2 | Pretendard 적용 | `assets/fonts/`, `src/app/_layout.tsx`, `src/theme/typography.ts` | **앱 전체 글꼴** |
| 3 | 버튼 | `src/components/ui/Button.tsx` | **Button 을 쓰는 모든 화면** |
| 4 | FAB | `src/components/ui/FloatingActionButton.tsx` | FAB 쓰는 화면 |
| 5 | 하단 탭 컬러 아이콘 | `assets/icons/tabs/*`, `src/app/(tabs)/_layout.tsx`, `src/components/common/BottomTabBar.tsx` | 탭 5개 |
| 6 | 홈 | `MonthlySummaryCard.tsx`, `HomeScreen.tsx`, `Badge.tsx`, `SectionHeader.tsx` | 홈 |
| 7 | 온보딩 | `OnboardingIllustrations.tsx`, `OnboardingScreen.tsx`, `src/app/onboarding.tsx` | 온보딩 |

3·4번은 다른 화면 모양도 같이 바뀐다. **팀과 먼저 맞추고** 진행한다. 한 PR 에 다 넣기보다 1~5 (공용) / 6 (홈) / 7 (온보딩) 세 덩어리로 나누는 걸 추천.

---

## 1. 토큰 추가

`src/theme/colors.ts` 에 아래를 추가한다 (기존 값은 건드리지 않는다).

```ts
  // 지갑·카드 리디자인 — 버튼
  ink: '#24252D',               // 주 버튼, FAB (흰 글자 대비 15.2:1)
  inkPressed: '#15161C',
  surfaceButton: '#F0F0F4',     // 보조 버튼
  surfaceButtonPressed: '#E4E5EA',
  buttonDisabled: '#E4E5EA',
  buttonDisabledText: '#8A8EA0',

  // 지갑 카드 (홈 요약 카드, 온보딩 일러스트)
  walletTop: '#34353F',
  walletBottom: '#2A2B33',
  walletStitch: 'rgba(255, 255, 255, 0.22)',
  onWallet: 'rgba(255, 255, 255, 0.72)',     // 지갑 위 보조 글자
  onWalletChip: 'rgba(255, 255, 255, 0.12)', // 지갑 위 배지 배경

  // 하단 탭 — 선택된 탭의 라벨 색(흰 배경 대비 4.5:1 이상)과 아이콘 뒤 알약 색.
  // 아이콘 자체 색(#E2702F 등)은 SVG 안에 있다. 아이콘 색을 라벨에 그대로 쓰면 11px 에서 대비가 3.2~4.1:1 로 모자라서 한 단계 진하게 했다
  tabSubscriptions: '#5B5BD6', // 5.4:1
  tabSubscriptionsTint: '#E6E6FA',
  tabCalendar: '#B4541C',      // 5.0:1
  tabCalendarTint: '#FDE9DC',
  tabStats: '#17765A',         // 5.6:1
  tabStatsTint: '#DDF3EA',
  tabCommunity: '#1F65C2',     // 5.7:1
  tabCommunityTint: '#DEEBFB',
  tabMy: '#B03A64',            // 5.8:1
  tabMyTint: '#FBE3EC',
```

`src/theme/shadows.ts` 의 `fab` 을 보라 → 무채색으로 바꾸고 지갑용을 추가한다.

```ts
  fab: { boxShadow: '0px 10px 20px -8px rgba(20, 22, 34, 0.5)' },
  wallet: { boxShadow: '0px 16px 32px -20px rgba(20, 22, 34, 0.6)' },
```

## 2. Pretendard

1. [Pretendard 릴리스](https://github.com/orioncactus/pretendard/releases)에서 **정적 OTF 4개**를 받아 `assets/fonts/` 에 둔다:
   `Pretendard-Regular.otf`, `Pretendard-Medium.otf`, `Pretendard-SemiBold.otf`, `Pretendard-Bold.otf`
   (가변 폰트 `PretendardVariable` 은 Android 에서 굵기가 안 먹으니 쓰지 않는다. 라이선스 OFL — 앱 포함 가능)
2. `src/app/_layout.tsx` 에서 `useFonts` 로 불러오고, 다 불러올 때까지 스플래시를 유지한다.

```tsx
import { useFonts } from 'expo-font';

const [fontsLoaded] = useFonts({
  'Pretendard-Regular': require('@/assets/fonts/Pretendard-Regular.otf'),
  'Pretendard-Medium': require('@/assets/fonts/Pretendard-Medium.otf'),
  'Pretendard-SemiBold': require('@/assets/fonts/Pretendard-SemiBold.otf'),
  'Pretendard-Bold': require('@/assets/fonts/Pretendard-Bold.otf'),
});
if (!fontsLoaded) return null; // 스플래시는 preventAutoHideAsync 로 이미 떠 있다
```

   `AnimatedSplashOverlay` 가 언제 `hideAsync` 를 부르는지 먼저 확인할 것 — 폰트보다 먼저 숨기면 시스템 글꼴이 한 번 깜빡인다.

3. `src/theme/typography.ts` — **Android 는 커스텀 글꼴에 `fontWeight` 를 주면 굵기가 무시되거나 시스템 글꼴로 돌아간다.** 그래서 굵기별 글꼴 이름을 쓴다.

```ts
export const fonts = {
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semibold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
} as const;

const WEIGHT_TO_FONT = { '400': fonts.regular, '500': fonts.medium, '600': fonts.semibold, '700': fonts.bold } as const;

/** { fontSize, fontWeight } → { fontSize, fontFamily } */
const withFont = <T extends Record<string, TextStyle>>(styles: T): T =>
  Object.fromEntries(
    Object.entries(styles).map(([k, { fontWeight = '400', ...rest }]) => [
      k,
      { ...rest, fontFamily: WEIGHT_TO_FONT[fontWeight as keyof typeof WEIGHT_TO_FONT] ?? fonts.regular },
    ]),
  ) as T;

export const typography = withFont({ /* 지금 있는 토큰 그대로 */ });
```

4. 토큰 밖에서 `fontWeight` 를 직접 쓰는 곳이 17개 파일 있다 (`grep -rn "fontWeight" src`). 예: `BottomTabBar` 의 `labelFocused`. 각각 `fontFamily: fonts.bold` 처럼 바꾼다.
5. 온보딩 제목은 `letterSpacing: -0.5` (26px 의 -2%) 를 더한다. 본문·작은 글자에는 자간을 주지 않는다.

## 3. Button

`src/components/ui/Button.tsx` — 구조는 그대로, 색과 눌림만 바꾼다.

| 상태 | primary | secondary |
|---|---|---|
| 기본 | 배경 `colors.ink`, 글자 흰색 | 배경 `colors.surfaceButton`, 글자 `colors.ink` |
| 눌림 | 배경 `colors.inkPressed` + `transform: [{ scale: 0.98 }]` | 배경 `colors.surfaceButtonPressed` + 0.98 |
| 비활성 | 배경 `colors.buttonDisabled`, 글자 `colors.buttonDisabledText` | 같음 |

- `pressed` 의 `opacity: 0.85` 는 지운다 (색과 크기로 눌림 표시).
- 비활성 글자색: 지금은 `disabled` 때 글자가 흰색이라 회색 배경 위에서 잘 안 보인다 → `titleDisabled` 스타일 추가.
- 크기: lg 56 / `radius.lg`(14), md 48 / `radius.md`(12). **md 높이를 52 → 48** 로 (시안 기준). 바꾸면 md 쓰는 화면을 한 번씩 확인.
- 다른 화면으로 넘어가는 보조 버튼에는 `trailingIcon` 으로 `chevron-right-small.svg` 를 붙인다 (색 `colors.ink`).

## 4. FloatingActionButton

- `backgroundColor: colors.ink`, `...shadows.fab` (1번에서 무채색으로 바뀜)
- 눌림: `backgroundColor: colors.inkPressed` + `transform: [{ scale: 0.96 }]`, `opacity` 제거
- 아이콘 `plus.svg` 는 이미 흰색이라 그대로

## 5. 하단 탭 컬러 아이콘

**5-1. 아이콘 5개를 새로 만든다.** 색이 고정인 2톤 아이콘이라 `currentColor` 를 쓰지 않는다. 기존 파일은 두고 `assets/icons/tabs/<이름>-color.svg` 로 추가한다. (24×24, 선 1.8)

`subscriptions-color.svg`
```svg
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5z" fill="#B9B9F0" stroke="#5B5BD6"/><path d="M3 12.5l9 5 9-5" stroke="#5B5BD6"/><path d="M3 16.5l9 5 9-5" stroke="#8E8EE6"/></svg>
```
`calendar-color.svg`
```svg
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3" fill="#FFD8BF" stroke="#E2702F"/><path d="M4 10h16M9 3v4M15 3v4" stroke="#E2702F"/><circle cx="15.5" cy="15" r="1.6" fill="#E2702F"/></svg>
```
`stats-color.svg`
```svg
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5" fill="#BFE8D7" stroke="#1F9470"/><path d="M12 3.5V12h8.5A8.5 8.5 0 0 0 12 3.5z" fill="#1F9470" stroke="#1F9470"/></svg>
```
`community-color.svg`
```svg
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 9h4v9h-1v3l-4-3h-5v-2" fill="#C9DEF8" stroke="#2F7DE1"/><path d="M4 5h12v9H9l-4 3v-3H4z" fill="#FFFFFF" stroke="#2F7DE1"/></svg>
```
`my-color.svg`
```svg
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4" fill="#F8C7D8" stroke="#D4537F"/><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" fill="#F8C7D8" stroke="#D4537F"/></svg>
```

**5-2. `src/app/(tabs)/_layout.tsx`** — import 를 `-color.svg` 로 바꾸고, 탭마다 색을 표준 옵션으로 넘긴다.

```tsx
<Tabs.Screen
  name="calendar"
  options={{
    title: '캘린더',
    tabBarIcon: tabIcon(CalendarIcon),
    tabBarActiveTintColor: colors.tabCalendar,          // 선택 시 라벨 색
    tabBarActiveBackgroundColor: colors.tabCalendarTint, // 선택 시 아이콘 뒤 알약
  }}
/>
```

**5-3. `BottomTabBar.tsx`**

- 아이콘을 `48×32`, `borderRadius: 16` 인 `View` 로 감싸고, `focused` 일 때만 `backgroundColor: options.tabBarActiveBackgroundColor`
- 라벨: 선택 = `options.tabBarActiveTintColor` + `fonts.bold`, 나머지 = `colors.textSecondary` (`textSubtle` #73788B 는 대비 4.39:1 로 살짝 모자람)
- `tab` 높이 50 → 56, `gap` 3 → 2, 아이콘 `size` 21 → 24
- 아이콘 색은 SVG 에 고정이라 `color` 인자는 더 이상 쓰지 않는다 (`tabIcon` 에서 `color` 를 빼도 됨)
- 배경은 지금처럼 흰색 단색 + 위 구분선

## 6. 홈

**6-1. `MonthlySummaryCard.tsx` → 지갑 카드**

`Card` 대신 `expo-linear-gradient`(이미 설치됨)로 만든다.

```tsx
<LinearGradient colors={[colors.walletTop, colors.walletBottom]} style={styles.wallet}>
  <View pointerEvents="none" style={styles.stitch} />
  {/* 제목 줄, 금액, 설명 — 지금 구조 그대로 */}
</LinearGradient>
```

| 스타일 | 값 |
|---|---|
| `wallet` | `borderRadius: 22`, `paddingTop: 26`, `paddingHorizontal: 26`, `paddingBottom: 24`, `gap: spacing.sm`, `...shadows.wallet` |
| `stitch` | `position: 'absolute'`, `top/left/right/bottom: 8`, `borderWidth: 1.5`, `borderStyle: 'dashed'`, `borderColor: colors.walletStitch`, `borderRadius: 15` |
| 제목 `n월 총 구독료` | `colors.onWallet` |
| 금액 | `typography.amountXL` + `color: colors.white`, `letterSpacing: -0.8` |
| 설명 | `colors.onWallet` |
| 배지 `이용 중 n개` | `Badge` 에 `tone="onWallet"` 추가 (아래 6-3) |

**6-2. `HomeScreen.tsx`**

- 비교 버튼: 직접 만든 `Pressable` + `comparisonCta*` 스타일을 지우고 공용 버튼으로
  ```tsx
  <Button variant="secondary" size="md" title="해지하면 얼마나 아낄까?"
    trailingIcon={<ChevronRightSmall width={16} height={16} />} onPress={onPressComparison} />
  ```
  이러면 `colors.ctaDark`·`ctaAccent` 를 쓰는 곳이 없어진다 (다른 데서 안 쓰면 토큰도 삭제).
- 알림 벨: `hitSlop` 대신 `44×44` 원형 `Pressable` (`borderRadius: 22`, 눌림 시 `colors.surfaceButton`)
- `safeArea` 배경은 **`colors.backgroundMuted` 그대로** (배경 원복 결정)
- `section` 의 `gap: 10` → `spacing.md`(12), `myCard` 의 `padding: 14`·`gap: 10` → `spacing.lg`·`spacing.md` (4px 그리드)

**6-3. `Badge.tsx`** — `TONES` 에 두 가지를 추가/조정한다.

```ts
  primary: { background: colors.primarySoft, text: colors.primaryStrong }, // D-1 글자 #5B5BD6(4.7:1) → #3D3DB8(7.1:1)
  onWallet: { background: colors.onWalletChip, text: colors.white },
```

**6-4. `SectionHeader.tsx`** — "전체 n개 보기 ›" 의 터치 영역을 44 로: `Pressable` 에 `minHeight: 44`, `justifyContent: 'center'`, `paddingHorizontal: spacing.sm` (`hitSlop` 만으로는 높이가 모자람). 글자 속 `›` 는 그대로 둬도 되고 `chevron-right-small.svg` 로 바꿔도 된다.

## 7. 온보딩

### 7-1. 일러스트 (`OnboardingIllustrations.tsx`) 다시 그리기

캔버스 크기 `ILLUSTRATION_WIDTH = 390`, `ILLUSTRATION_HEIGHT = 380` (330 → 380). 좌표는 시안 그대로 절대 위치.

**지우는 것**: `Backdrop`(연보라 원 + 점 3개), `ShadowCard`(보라 그림자 레이어). 다 지운 뒤 `illustDecor`, `illustDecorStrong`, `illustShadow`, `illustScanGlow` 토큰을 쓰는 곳이 없으면 삭제.

**새 공용 부품 2개**

| 부품 | 모양 |
|---|---|
| `Wallet` | 6-1 과 같은 지갑 (`walletTop`→`walletBottom`, radius 24, 박음질 inset 8 / radius 17). props: 위치·크기, `children` |
| `ServiceCard` | 카드 비율 1.58, radius 14. 윗줄에 `[마크 22×22] 이름 ··· 오른쪽 슬롯(금액/배지)`, padding 12·14. props: `brand`, `right` |

서비스 색·마크는 하드코딩하지 말고 `src/features/subscription/serviceBrands.ts` 의 값을 쓴다 (넷플릭스 `#141414`/`#E50914`, iCloud+ `#EAF1FB`/`#2F7DE1`, 스포티파이 카드 `#127A3E`/마크 `#1ED760`). `☁`, `♪` 같은 문자 대신 SVG 마크.

**페이지별 배치** (left, top, width × height)

| 페이지 | 요소 |
|---|---|
| 1 모아요 | 넷플릭스 카드 (70, 34, 250×158) → iCloud+ (62, 78, 266×158) → 스포티파이 (54, 122, 282×158) → 지갑 (40, 172, 310×196): "이번 달 구독" / "61,790원" 36px / 왼쪽 아래 서비스 색 점 3개, 오른쪽 아래 "매달 자동 결제" |
| 2 등록 | 스캔 프레임 모서리 4개 (62, 4, 266×238, 선 3 `colors.primary`) · 승인 내역 카드 (82, 24, 너비 226, 흰색 + 옅은 테두리): 가맹점·승인금액·승인일시 값에 `colors.primarySoft` 형광펜 · 스캔선 (74, 104, 242×2) · 넷플릭스 카드 (62, 270) 오른쪽에 초록 "✓ 등록됨" 배지 · 지갑 (40, 322) 아래가 잘림 — 일러스트 영역에 `overflow: 'hidden'` |
| 3 알림 | 넷플릭스 카드 (54, 56, 282×178): "다음 결제" / "10월 12일" 24px / "17,000원" · 그 위에 알림 카드 (24, 8, 너비 342): 보라 종 아이콘 + "내일 넷플릭스가 결제돼요" + "10월 12일 · 17,000원" · 주간 달력 (24, 262, 너비 342, 배경 `#F5F5F7`): 11~17일, 12일만 보라 원 |
| 4 비교 | 빈 슬롯 점선 (70, 34, 250×150) · iCloud+ (62, 78) · 스포티파이 (54, 122) · 넷플릭스 카드가 빠져나가는 중 (150, -2, 220×140, `rotate: '10deg'`, "해지" 배지) · 지갑 (40, 172): "넷플릭스 해지하면" / "44,790원" + 취소선 "61,790원" / "1년 204,000원 절약" 초록 배지 + "커피 약 40잔" |

> 4페이지 44,790원은 61,790 − 17,000 으로 계산한 값이다. 온보딩은 소개용 고정 예시라 서버 데이터를 쓰지 않는다.

### 7-2. 접근성·품질 (진단 1~10번)

| # | 할 일 | 위치 |
|---|---|---|
| 1 | "건너뛰기" `Pressable` 에 `minHeight: 44`, `paddingHorizontal: spacing.sm`, `justifyContent: 'center'` | `OnboardingScreen.tsx` header |
| 2 | 언어 버튼: 아직 기능이 없으니 **`onPressLanguage` 가 있을 때만 그린다**. 그릴 땐 높이 44, `paddingLeft 12 / paddingRight 14`, `borderRadius: 22` | 같은 곳 |
| 3 | 일러스트를 감싼 `View` 에 `accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"` (iOS·Android 각각) | `page` 안 일러스트 래퍼 |
| 4 | 일러스트 안 `Text` 전부 `allowFontScaling={false}` — `text()` 헬퍼를 쓰는 `Text` 를 작은 `IllustText` 컴포넌트로 바꾸면 한 번에 처리 | `OnboardingIllustrations.tsx` |
| 5 | 축소 비율을 가로·세로 둘 다로: 페이저 `onLayout` 으로 높이를 재서 `scale = Math.min(1, width / 390, (pagerHeight - 텍스트영역) / 380)` | `OnboardingScreen.tsx:84` |
| 6 | 문자 마크(☁ ♪ N) → SVG 마크 (7-1) | 일러스트 |
| 7 | `onScrollEndDrag={handleScrollEnd}` 삭제, `onMomentumScrollEnd` 만 남긴다 | `OnboardingScreen.tsx:118` |
| 8 | 하드코딩 값 → 토큰/4px 그리드: header `marginTop: 9` 삭제, page `paddingTop: 39` → `spacing.sm`, title `marginTop: 33` → `spacing.xl`, description `marginTop: 20` → `spacing.md`, footer `gap: 40` → 32, `paddingBottom: 30` → 48, skip `fontSize: 14` → `typography` 토큰 | `OnboardingScreen.tsx` styles |
| 9 | 일러스트 보조 글자 대비 — 3번으로 스크린리더에서 숨기므로 장식으로 처리, 별도 수정 없음 | — |
| 10 | 동작 줄이기: `useReducedMotion()` (react-native-reanimated) → `scrollTo({ ..., animated: !reduceMotion })` | `goNext` |

진행 점: 선택된 점 너비 24 → 20. 색은 그대로(보라). 버튼은 3번 작업으로 자동으로 짙은 회색이 된다.

## 확인

- `npx tsc --noEmit`
- `npx expo start` → 웹 `w` → 390×844 로 시안과 나란히 비교 (CLAUDE.md 방식)
- 실기기: Android 에서 Pretendard 굵기 4단계가 다 다르게 보이는지, 글자 크기 최대에서 온보딩 일러스트가 그대로인지, VoiceOver/TalkBack 으로 온보딩을 넘길 때 일러스트 속 숫자를 읽지 않는지
- 다른 화면 회귀: Button(md 높이 변경)·FAB·탭 바를 쓰는 화면 한 번씩
