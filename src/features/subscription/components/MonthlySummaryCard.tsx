import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WalletCard } from '@/components/common/WalletCard';
import { Badge } from '@/components/ui/Badge';
import { colors, radius, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

import type { BudgetLevel, BudgetStatus } from '../utils/budget';

type MonthlySummaryCardProps = {
  month: number;
  totalPrice: number;
  activeCount: number;
  description: string;
  /**
   * [월 예산 연계 - 권기쁨] 월 예산과 비교한 결과.
   * - null: 예산을 아직 안 정함 → 예산 설정 안내
   * - undefined: 내 정보를 아직 못 불러옴 → 예산 줄을 안 보여 준다
   */
  budget?: BudgetStatus | null;
  /** 예산 설정·수정 화면으로 */
  onPressBudget?: () => void;
};

// 지갑 카드 위라 밝은 색: 여유 초록 / 주의 노랑 / 초과 빨강 (월 예산 화면과 같은 색)
const LEVEL_COLOR: Record<BudgetLevel, string> = {
  ok: colors.walletBarOk,
  warn: colors.walletBarWarn,
  over: colors.walletBarOver,
};

function budgetMessage(status: BudgetStatus) {
  if (status.level === 'over') return `예산을 ${formatWon(status.over)} 넘었어요. 정리할 구독을 살펴보세요.`;
  if (status.level === 'warn') return `예산이 ${formatWon(status.remaining)} 남았어요. 새 구독은 신중하게!`;
  return `예산이 ${formatWon(status.remaining)} 남았어요.`;
}

/** 홈 상단 이번 달 총 구독료 — 박음질 테두리가 있는 지갑 모양 카드 */
export function MonthlySummaryCard({
  month,
  totalPrice,
  activeCount,
  description,
  budget,
  onPressBudget,
}: MonthlySummaryCardProps) {
  const levelColor = budget ? LEVEL_COLOR[budget.level] : null;
  const percent = budget ? Math.round(budget.ratio * 100) : 0;

  return (
    <WalletCard style={styles.wallet}>
      <View style={styles.heading}>
        <Text style={styles.headingText}>{`${month}월 총 구독료`}</Text>
        <Badge label={`이용 중 ${activeCount}개`} tone="onWallet" />
      </View>
      <Text style={styles.total}>{formatWon(totalPrice)}</Text>
      <Text style={styles.description}>{description}</Text>

      {budget && levelColor ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`월 예산 ${formatWon(budget.budget)} 중 ${percent}% 사용. 예산 수정`}
          onPress={onPressBudget}
          style={styles.budget}
        >
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>{`월 예산 ${formatWon(budget.budget)}`}</Text>
            <Text style={[styles.budgetPercent, { color: levelColor }]}>{`${percent}%`}</Text>
          </View>
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: Math.min(percent, 100) }}
          >
            <View style={[styles.fill, { width: `${Math.min(percent, 100)}%`, backgroundColor: levelColor }]} />
          </View>
          <Text style={[styles.budgetMessage, budget.level !== 'ok' && { color: levelColor }]}>
            {budgetMessage(budget)}
          </Text>
        </Pressable>
      ) : budget === null ? (
        <Pressable accessibilityRole="button" onPress={onPressBudget} style={styles.setBudget}>
          <Text style={styles.setBudgetText}>월 예산을 정하면 남은 금액과 초과 여부를 알려드려요 ›</Text>
        </Pressable>
      ) : null}
    </WalletCard>
  );
}

const styles = StyleSheet.create({
  wallet: {
    gap: spacing.sm,
    paddingTop: 26,
    paddingHorizontal: 26,
    paddingBottom: spacing.xxl,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headingText: {
    ...typography.body14Regular,
    color: colors.onWallet,
  },
  total: {
    ...typography.amountXL,
    letterSpacing: -0.8,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  description: {
    ...typography.caption,
    color: colors.onWallet,
  },
  // 예산 줄: 지갑 안에서 박음질 대신 옅은 구분선으로 나눈다
  budget: {
    gap: 6,
    marginTop: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.onWalletChip,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  budgetLabel: {
    ...typography.captionSm,
    color: colors.onWallet,
  },
  budgetPercent: {
    ...typography.captionSmBold,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.walletTrack,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  budgetMessage: {
    ...typography.captionSm,
    color: colors.onWallet,
  },
  setBudget: {
    marginTop: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.onWalletChip,
  },
  setBudgetText: {
    ...typography.captionSm,
    color: colors.white,
  },
});
