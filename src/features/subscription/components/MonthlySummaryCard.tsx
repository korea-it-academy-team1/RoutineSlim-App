import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/common/Card';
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

const LEVEL_COLOR: Record<BudgetLevel, { bar: string; text: string; soft: string }> = {
  ok: { bar: colors.primary, text: colors.textSubtle, soft: colors.primarySoft },
  warn: { bar: colors.warning, text: colors.warning, soft: colors.warningSoft },
  over: { bar: colors.danger, text: colors.danger, soft: colors.dangerSoft },
};

function budgetMessage(status: BudgetStatus) {
  if (status.level === 'over') return `예산을 ${formatWon(status.over)} 넘었어요. 정리할 구독을 살펴보세요.`;
  if (status.level === 'warn') return `예산이 ${formatWon(status.remaining)} 남았어요. 새 구독은 신중하게!`;
  return `예산이 ${formatWon(status.remaining)} 남았어요.`;
}

export function MonthlySummaryCard({
  month,
  totalPrice,
  activeCount,
  description,
  budget,
  onPressBudget,
}: MonthlySummaryCardProps) {
  const level = budget ? LEVEL_COLOR[budget.level] : null;
  const percent = budget ? Math.round(budget.ratio * 100) : 0;

  return (
    <Card style={styles.card}>
      <View style={styles.heading}>
        <Text style={styles.headingText}>{`${month}월 총 구독료`}</Text>
        <Badge label={`이용 중 ${activeCount}개`} />
      </View>
      <Text style={styles.total}>{formatWon(totalPrice)}</Text>
      <Text style={styles.description}>{description}</Text>

      {budget && level ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`월 예산 ${formatWon(budget.budget)} 중 ${percent}% 사용. 예산 수정`}
          onPress={onPressBudget}
          style={styles.budget}
        >
          <View style={styles.budgetRow}>
            <Text style={styles.budgetLabel}>{`월 예산 ${formatWon(budget.budget)}`}</Text>
            <Text style={[styles.budgetPercent, { color: level.text }]}>{`${percent}%`}</Text>
          </View>
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: Math.min(percent, 100) }}
          >
            <View style={[styles.fill, { width: `${Math.min(percent, 100)}%`, backgroundColor: level.bar }]} />
          </View>
          <Text style={[styles.budgetMessage, { color: level.text }]}>{budgetMessage(budget)}</Text>
        </Pressable>
      ) : budget === null ? (
        <Pressable accessibilityRole="button" onPress={onPressBudget} style={styles.setBudget}>
          <Text style={styles.setBudgetText}>월 예산을 정하면 남은 금액과 초과 여부를 알려드려요 ›</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headingText: {
    ...typography.caption,
    color: colors.textSubtle,
  },
  total: {
    ...typography.amountXL,
    color: colors.primary,
  },
  description: {
    ...typography.captionSm,
    color: colors.textSubtle,
  },
  budget: {
    gap: 6,
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  budgetLabel: {
    ...typography.captionSm,
    color: colors.textSubtle,
  },
  budgetPercent: {
    ...typography.captionSmBold,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.backgroundMuted,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  budgetMessage: {
    ...typography.captionSm,
  },
  setBudget: {
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  setBudgetText: {
    ...typography.captionSm,
    color: colors.primary,
  },
});
