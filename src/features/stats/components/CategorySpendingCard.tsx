import { StyleSheet, Text, View } from 'react-native';

import { WalletCard } from '@/components/common/WalletCard';
import { CATEGORY_META } from '@/features/subscription/categories';
import { getBudgetStatus } from '@/features/subscription/utils/budget';
import { colors, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

import { formatPercent, type CategorySummary } from '../utils/summarizeByCategory';

type CategorySpendingCardProps = {
  total: number;
  count: number;
  categories: CategorySummary[];
  /** 금액 위 문구 (지난달: 결제한 구독료, 다음 달: 결제 예정 구독료) */
  caption?: string;
  /**
   * [통계 예산선 - 권기쁨] 마이 > 월 예산. 있으면 막대 위에 예산 위치를 세로선으로 표시하고
   * 막대 길이를 예산 대비로 보여 준다 (예산을 넘으면 막대가 꽉 차고 선이 안쪽에 온다)
   */
  budget?: number | null;
};

// 지갑 카드(어두운 바탕) 위 글자색. 홈 지갑 카드와 같은 색을 쓴다
const LEVEL_TEXT = { ok: colors.walletBarOk, warn: colors.walletBarWarn, over: colors.walletBarOver } as const;

/** 통계 상단 지갑 카드 — 월 총액 + 카테고리 비중 막대 (+ 월 예산선) */
export function CategorySpendingCard({
  total,
  count,
  categories,
  caption = '이번 달 총 구독료',
  budget,
}: CategorySpendingCardProps) {
  const shares = categories.filter((c) => c.total > 0);
  const summary = shares.map((c) => `${CATEGORY_META[c.category].label} ${formatPercent(c.ratio)}`).join(', ');

  const status = getBudgetStatus(total, budget);
  // 막대 전체 길이 = 예산과 총액 중 큰 쪽. 예산이 없으면 지금처럼 총액이 꽉 찬다
  const scale = status ? Math.max(total, status.budget) : total;
  const filled = scale > 0 ? total / scale : 0;
  const budgetAt = status && scale > 0 ? status.budget / scale : null;

  const budgetText = status
    ? status.level === 'over'
      ? `월 예산 ${formatWon(status.budget)}보다 ${formatWon(status.over)} 많아요`
      : `월 예산 ${formatWon(status.budget)} 중 ${Math.round(status.ratio * 100)}% · ${formatWon(status.remaining)} 남음`
    : null;

  return (
    <WalletCard>
      <View style={styles.heading}>
        <Text style={styles.caption}>{caption}</Text>
        <Text style={styles.caption}>{`${count}개 구독`}</Text>
      </View>
      <Text style={styles.total}>{formatWon(total)}</Text>

      <View style={styles.barArea}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`카테고리별 비중: ${summary}${budgetText ? `. ${budgetText}` : ''}`}
          style={[styles.track, status ? styles.trackWithBudget : null]}
        >
          <View style={[styles.bar, { width: `${filled * 100}%` }]}>
            {shares.map((c) => (
              <View key={c.category} style={{ flex: c.total, backgroundColor: CATEGORY_META[c.category].color }} />
            ))}
          </View>
        </View>
        {budgetAt !== null ? (
          <View
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
            style={[styles.budgetLine, { left: `${budgetAt * 100}%` }]}
          />
        ) : null}
      </View>

      {budgetText && status ? (
        <Text style={[styles.budgetText, { color: LEVEL_TEXT[status.level] }]}>{budgetText}</Text>
      ) : null}

      <View style={styles.legend} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {shares.map((c) => (
          <View key={c.category} style={styles.legendItem}>
            <View style={[styles.key, { backgroundColor: CATEGORY_META[c.category].color }]} />
            <Text style={styles.legendLabel}>{CATEGORY_META[c.category].label}</Text>
            <Text style={styles.legendValue}>{formatPercent(c.ratio)}</Text>
          </View>
        ))}
        {budgetAt !== null ? (
          <View style={styles.legendItem}>
            <View style={styles.budgetKey} />
            <Text style={styles.legendLabel}>월 예산</Text>
          </View>
        ) : null}
      </View>
    </WalletCard>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  caption: {
    ...typography.body14Regular,
    color: colors.onWallet,
  },
  total: {
    ...typography.amountXL,
    marginTop: 6,
    letterSpacing: -0.8,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  // 예산선이 막대 위아래로 조금 튀어나오게 바깥 묶음을 둔다
  barArea: {
    marginTop: spacing.lg,
    justifyContent: 'center',
  },
  track: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  trackWithBudget: {
    backgroundColor: colors.walletTrack,
  },
  bar: {
    height: '100%',
    flexDirection: 'row',
    gap: 2,
  },
  budgetLine: {
    position: 'absolute',
    top: -4,
    bottom: -4,
    width: 2,
    marginLeft: -1,
    borderRadius: 1,
    backgroundColor: colors.white,
  },
  budgetText: {
    ...typography.captionSm,
    marginTop: spacing.sm,
    fontVariant: ['tabular-nums'],
  },
  legend: {
    marginTop: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 14,
    rowGap: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  key: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  budgetKey: {
    width: 2,
    height: 10,
    borderRadius: 1,
    backgroundColor: colors.white,
  },
  legendLabel: {
    ...typography.captionSm,
    color: colors.onWallet,
  },
  legendValue: {
    ...typography.captionSmBold,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
});
