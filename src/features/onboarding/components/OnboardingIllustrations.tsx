import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type TextProps, type TextStyle, type ViewStyle } from 'react-native';

import BellIcon from '@/assets/images/onboarding/bell.svg';
import CheckMark from '@/assets/images/onboarding/check-mark.svg';
import { getServiceBrand } from '@/features/subscription/serviceBrands';
import { colors, fonts, radius, shadows, spacing } from '@/theme';

/**
 * 온보딩 일러스트 — 지갑과 카드.
 * 390×380 캔버스에 시안 좌표 그대로 절대 위치로 놓고, 좁은 화면에서는 OnboardingScreen 이 통째로 축소한다.
 * 장식이라 스크린리더에서는 숨기고(OnboardingScreen), 글자 크기 설정의 영향도 받지 않는다(IllustText).
 * 금액·날짜는 소개용 고정 예시다 (서버 데이터 아님).
 */
export const ILLUSTRATION_WIDTH = 390;
export const ILLUSTRATION_HEIGHT = 380;

type Box = { left: number; top: number; width?: number; height?: number };

const at = ({ left, top, width, height }: Box): ViewStyle => ({ position: 'absolute', left, top, width, height });

const CARD_WIDTH = { back: 250, middle: 266, front: 282 } as const;
const CARD_HEIGHT = 158;

/** 고정 크기 캔버스 안의 글자 — 시스템 글자 크기를 따라 커지면 카드 밖으로 넘친다 */
function IllustText({ size, color, weight = 'bold', style, ...rest }: TextProps & {
  size: number;
  color: string;
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
}) {
  const base: TextStyle = { fontSize: size, lineHeight: Math.round(size * 1.3), fontFamily: fonts[weight], color };
  return <Text allowFontScaling={false} style={[base, style]} {...rest} />;
}

/** 박음질 테두리가 있는 지갑 */
function Wallet({ box, children }: { box: Box; children?: ReactNode }) {
  return (
    <LinearGradient colors={[colors.walletTop, colors.walletBottom]} style={[at(box), styles.wallet]}>
      <View style={styles.walletStitch} />
      {children}
    </LinearGradient>
  );
}

/** 서비스 대표색 카드. 윗줄에 [로고] 이름 ··· 오른쪽 슬롯 */
function ServiceCard({
  name,
  box,
  right,
  rotate,
  children,
}: {
  name: string;
  box: Box;
  right?: ReactNode;
  rotate?: string;
  children?: ReactNode;
}) {
  const { logo } = getServiceBrand(name);
  const dark = isDark(logo.background);
  return (
    <View
      style={[
        at({ height: CARD_HEIGHT, ...box }),
        styles.serviceCard,
        { backgroundColor: logo.background },
        rotate ? { transform: [{ rotate }] } : null,
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.mark, { backgroundColor: dark ? colors.onWalletChip : colors.white }]}>
          {logo.kind === 'text' ? (
            <IllustText size={13} color={logo.color}>
              {logo.text}
            </IllustText>
          ) : (
            <logo.Icon width={16} height={16} />
          )}
        </View>
        <IllustText size={14} weight="semibold" color={dark ? colors.white : colors.textPrimary} style={styles.flex}>
          {name}
        </IllustText>
        {right}
      </View>
      {children}
    </View>
  );
}

/** 카드 윗줄 오른쪽의 금액 */
function Price({ value, onDark }: { value: string; onDark: boolean }) {
  return (
    <IllustText size={14} weight="semibold" color={onDark ? colors.white : colors.textPrimary} style={styles.tabular}>
      {value}
    </IllustText>
  );
}

// 1. 흩어진 구독, 한곳에 모아요
export function CollectIllustration() {
  return (
    <View style={styles.canvas}>
      <ServiceCard name="넷플릭스" box={{ left: 70, top: 34, width: CARD_WIDTH.back }} right={<Price value="17,000원" onDark />} />
      <ServiceCard name="iCloud+" box={{ left: 62, top: 78, width: CARD_WIDTH.middle }} right={<Price value="1,100원" onDark={false} />} />
      <ServiceCard name="스포티파이" box={{ left: 54, top: 122, width: CARD_WIDTH.front }} right={<Price value="10,900원" onDark />} />
      <Wallet box={{ left: 40, top: 172, width: 310, height: 196 }}>
        <IllustText size={14} weight="medium" color={colors.onWallet} style={at({ left: 28, top: 34 })}>
          이번 달 구독
        </IllustText>
        <IllustText size={36} color={colors.white} style={[at({ left: 28, top: 56 }), styles.amount]}>
          61,790원
        </IllustText>
        <View style={[at({ left: 28, top: 158 }), styles.brandDots]}>
          {['넷플릭스', 'iCloud+', '스포티파이'].map((name) => (
            <View key={name} style={[styles.brandDot, { backgroundColor: getServiceBrand(name).accent.color }]} />
          ))}
        </View>
        <IllustText size={13} weight="medium" color={colors.onWalletMuted} style={styles.walletFootnote}>
          매달 자동 결제
        </IllustText>
      </Wallet>
    </View>
  );
}

// 2. 찍어서 올리면 자동으로 등록돼요
const RECEIPT_ROWS = [
  { label: '가맹점', value: 'NETFLIX.COM', read: true },
  { label: '승인금액', value: '17,000원', read: true },
  { label: '승인일시', value: '2026.10.12', read: true },
  { label: '카드', value: '신한 1234', read: false },
];

export function ScanIllustration() {
  return (
    <View style={[styles.canvas, styles.clip]}>
      {/* 카메라 프레임 모서리 */}
      <View style={at({ left: 62, top: 4, width: 266, height: 238 })}>
        <View style={[styles.corner, styles.cornerTopLeft]} />
        <View style={[styles.corner, styles.cornerTopRight]} />
        <View style={[styles.corner, styles.cornerBottomLeft]} />
        <View style={[styles.corner, styles.cornerBottomRight]} />
      </View>

      {/* 결제 캡처 — 읽어 낸 값에 형광펜 */}
      <View style={[at({ left: 82, top: 24, width: 226 }), styles.receipt]}>
        <View style={styles.receiptHeader}>
          <IllustText size={13} color={colors.textPrimary}>
            카드 승인
          </IllustText>
          <IllustText size={11} weight="medium" color={colors.textMuted}>
            신용 · 일시불
          </IllustText>
        </View>
        <View style={styles.hairline} />
        {RECEIPT_ROWS.map(({ label, value, read }) => (
          <View key={label} style={styles.receiptRow}>
            <IllustText size={12} weight="medium" color={colors.textMuted}>
              {label}
            </IllustText>
            <View style={read ? styles.highlight : null}>
              <IllustText size={12} weight={read ? 'semibold' : 'medium'} color={read ? colors.textPrimary : colors.textMuted}>
                {value}
              </IllustText>
            </View>
          </View>
        ))}
      </View>
      <View style={[at({ left: 74, top: 104, width: 242, height: 2 }), styles.scanLine]} />

      {/* 등록된 카드가 지갑으로 들어간다 */}
      <ServiceCard
        name="넷플릭스"
        box={{ left: 62, top: 270, width: CARD_WIDTH.middle }}
        right={
          <View style={styles.registered}>
            <CheckMark width={10} height={8} />
            <IllustText size={12} weight="semibold" color={colors.white}>
              등록됨
            </IllustText>
          </View>
        }
      />
      <Wallet box={{ left: 40, top: 322, width: 310, height: 196 }}>
        <IllustText size={13} weight="medium" color={colors.onWallet} style={at({ left: 28, top: 22 })}>
          매월 12일 · 17,000원
        </IllustText>
      </Wallet>
    </View>
  );
}

// 3. 결제일, 놓치지 않게 알려드려요
const WEEK = [
  { label: '일', date: 11 },
  { label: '월', date: 12 },
  { label: '화', date: 13 },
  { label: '수', date: 14 },
  { label: '목', date: 15 },
  { label: '금', date: 16 },
  { label: '토', date: 17 },
];
const PAYMENT_DATE = 12;

export function ReminderIllustration() {
  return (
    <View style={styles.canvas}>
      <ServiceCard
        name="넷플릭스"
        box={{ left: 54, top: 56, width: CARD_WIDTH.front, height: 178 }}
        right={<View style={styles.cardChip} />}
      >
        <View style={styles.nextPayment}>
          <IllustText size={12} weight="medium" color={colors.onWalletMuted}>
            다음 결제
          </IllustText>
          <View style={styles.nextPaymentRow}>
            <IllustText size={24} color={colors.white} style={styles.tabular}>
              10월 12일
            </IllustText>
            <IllustText size={15} weight="semibold" color={colors.white} style={styles.tabular}>
              17,000원
            </IllustText>
          </View>
        </View>
      </ServiceCard>

      <View style={[at({ left: 24, top: 8, width: 342 }), styles.notification]}>
        <View style={styles.bellBox}>
          <BellIcon width={18} height={18} />
        </View>
        <View style={styles.flex}>
          <View style={styles.notificationTitle}>
            <IllustText size={14} weight="semibold" color={colors.textPrimary}>
              내일 넷플릭스가 결제돼요
            </IllustText>
            <IllustText size={12} weight="medium" color={colors.textMuted}>
              D-1
            </IllustText>
          </View>
          <IllustText size={13} weight="regular" color={colors.textSecondary} style={styles.tabular}>
            10월 12일 · 17,000원
          </IllustText>
        </View>
      </View>

      <View style={[at({ left: 24, top: 262, width: 342 }), styles.week]}>
        {WEEK.map(({ label, date }, index) => {
          const isPayment = date === PAYMENT_DATE;
          const isSunday = index === 0;
          return (
            <View key={label} style={styles.weekDay}>
              <IllustText size={11} weight="medium" color={isSunday ? colors.sunday : colors.textMuted}>
                {label}
              </IllustText>
              <View style={[styles.weekDate, isPayment && styles.weekDatePayment]}>
                <IllustText
                  size={15}
                  weight={isPayment ? 'bold' : 'medium'}
                  color={isPayment ? colors.white : isSunday ? colors.sunday : colors.textPrimary}
                >
                  {date}
                </IllustText>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// 4. 계속할까, 끊을까? 비교하면 답이 보여요
export function CompareIllustration() {
  return (
    <View style={styles.canvas}>
      {/* 넷플릭스가 빠진 자리 */}
      <View style={[at({ left: 70, top: 34, width: CARD_WIDTH.back, height: 150 }), styles.emptySlot]} />
      {/* 빠져나가는 넷플릭스 — 남은 카드 뒤에 두어 그 금액을 가리지 않는다 */}
      <ServiceCard
        name="넷플릭스"
        box={{ left: 150, top: -2, width: 220, height: 140 }}
        rotate="10deg"
        right={
          <View style={styles.cancelChip}>
            <IllustText size={12} weight="semibold" color={colors.white}>
              해지
            </IllustText>
          </View>
        }
      />
      <ServiceCard name="iCloud+" box={{ left: 62, top: 78, width: CARD_WIDTH.middle }} right={<Price value="1,100원" onDark={false} />} />
      <ServiceCard name="스포티파이" box={{ left: 54, top: 122, width: CARD_WIDTH.front }} right={<Price value="10,900원" onDark />} />

      <Wallet box={{ left: 40, top: 172, width: 310, height: 196 }}>
        <IllustText size={14} weight="medium" color={colors.onWallet} style={at({ left: 28, top: 30 })}>
          넷플릭스 해지하면
        </IllustText>
        <View style={[at({ left: 28, top: 52 }), styles.afterRow]}>
          <IllustText size={36} color={colors.white} style={styles.amount}>
            44,790원
          </IllustText>
          <IllustText size={14} weight="medium" color={colors.onWalletMuted} style={styles.strike}>
            61,790원
          </IllustText>
        </View>
        <View style={[at({ left: 28, top: 140, width: 254 }), styles.savingRow]}>
          <View style={styles.savingBadge}>
            <IllustText size={13} color={colors.savingBadgeText} style={styles.tabular}>
              1년 204,000원 절약
            </IllustText>
          </View>
          <IllustText size={13} weight="medium" color={colors.onWallet}>
            커피 약 40잔
          </IllustText>
        </View>
      </Wallet>
    </View>
  );
}

/** 카드 배경이 어두우면 흰 글자 */
function isDark(hex: string) {
  const value = parseInt(hex.replace('#', ''), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
}

const CORNER = 28;
const CORNER_LINE = 3;

const styles = StyleSheet.create({
  canvas: {
    width: ILLUSTRATION_WIDTH,
    height: ILLUSTRATION_HEIGHT,
  },
  clip: {
    overflow: 'hidden',
  },
  flex: {
    flex: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  amount: {
    letterSpacing: -0.7,
    fontVariant: ['tabular-nums'],
  },

  wallet: {
    borderRadius: radius.xxl,
    ...shadows.wallet,
  },
  // 박음질 — 안쪽 8px, radius 24 - 8 + 1
  walletStitch: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    bottom: spacing.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.walletStitch,
    borderRadius: 17,
  },

  serviceCard: {
    borderRadius: radius.lg,
    ...shadows.serviceCard,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: spacing.md,
    paddingHorizontal: 14,
  },
  mark: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cardChip: {
    width: 30,
    height: 22,
    borderRadius: 5,
    backgroundColor: colors.cardChip,
  },
  nextPayment: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: spacing.lg,
    gap: spacing.xs,
  },
  nextPaymentRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  walletFootnote: {
    position: 'absolute',
    right: 28,
    bottom: 26,
  },
  brandDots: {
    flexDirection: 'row',
    gap: 6,
  },
  brandDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: colors.primary,
  },
  cornerTopLeft: { left: 0, top: 0, borderLeftWidth: CORNER_LINE, borderTopWidth: CORNER_LINE, borderTopLeftRadius: radius.md },
  cornerTopRight: { right: 0, top: 0, borderRightWidth: CORNER_LINE, borderTopWidth: CORNER_LINE, borderTopRightRadius: radius.md },
  cornerBottomLeft: { left: 0, bottom: 0, borderLeftWidth: CORNER_LINE, borderBottomWidth: CORNER_LINE, borderBottomLeftRadius: radius.md },
  cornerBottomRight: { right: 0, bottom: 0, borderRightWidth: CORNER_LINE, borderBottomWidth: CORNER_LINE, borderBottomRightRadius: radius.md },
  receipt: {
    gap: 10,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    ...shadows.floatingCard,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hairline: {
    height: 1,
    backgroundColor: colors.divider,
  },
  highlight: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.primarySoft,
  },
  scanLine: {
    borderRadius: 1,
    backgroundColor: colors.primary,
  },
  registered: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    height: 22,
    paddingLeft: 7,
    paddingRight: spacing.sm,
    borderRadius: 11,
    backgroundColor: colors.success,
  },

  notification: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: 14,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    ...shadows.floatingCard,
  },
  bellBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  notificationTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  week: {
    flexDirection: 'row',
    paddingTop: spacing.md,
    paddingBottom: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.backgroundMuted,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  weekDate: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDatePayment: {
    backgroundColor: colors.primary,
  },

  emptySlot: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.slotStitch,
    borderRadius: radius.lg,
  },
  cancelChip: {
    height: 22,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: colors.onWalletChip,
  },
  afterRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  strike: {
    textDecorationLine: 'line-through',
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savingBadge: {
    height: 28,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRadius: spacing.sm,
    backgroundColor: colors.savingBadge,
  },
});
