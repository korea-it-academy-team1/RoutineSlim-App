import { StyleSheet, Text, View } from 'react-native';

import { WalletCard } from '@/components/common/WalletCard';
import { CATEGORY_META } from '@/features/subscription/categories';
import { colors, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

import { formatPercent, type CategorySummary } from '../utils/summarizeByCategory';

type CategorySpendingCardProps = {
  total: number;
  count: number;
  categories: CategorySummary[];
  /** 금액 위 문구 (지난달: 결제한 구독료, 다음 달: 결제 예정 구독료) */
  caption?: string;
};

/** 통계 상단 지갑 카드 — 월 총액 + 카테고리 비중 막대 */
export function CategorySpendingCard({
  total,
  count,
  categories,
  caption = '이번 달 총 구독료',
}: CategorySpendingCardProps) {
  const shares = categories.filter((c) => c.total > 0);
  const summary = shares.map((c) => `${CATEGORY_META[c.category].label} ${formatPercent(c.ratio)}`).join(', ');

  return (
    <WalletCard>
      <View style={styles.heading}>
        <Text style={styles.caption}>{caption}</Text>
        <Text style={styles.caption}>{`${count}개 구독`}</Text>
      </View>
      <Text style={styles.total}>{formatWon(total)}</Text>

      <View accessible accessibilityRole="image" accessibilityLabel={`카테고리별 비중: ${summary}`} style={styles.bar}>
        {shares.map((c) => (
          <View key={c.category} style={{ flex: c.total, backgroundColor: CATEGORY_META[c.category].color }} />
        ))}
      </View>

      <View style={styles.legend} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {shares.map((c) => (
          <View key={c.category} style={styles.legendItem}>
            <View style={[styles.key, { backgroundColor: CATEGORY_META[c.category].color }]} />
            <Text style={styles.legendLabel}>{CATEGORY_META[c.category].label}</Text>
            <Text style={styles.legendValue}>{formatPercent(c.ratio)}</Text>
          </View>
        ))}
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
  bar: {
    height: 10,
    marginTop: spacing.lg,
    flexDirection: 'row',
    gap: 2,
    borderRadius: 5,
    overflow: 'hidden',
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
