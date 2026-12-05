import { StyleSheet, Text, View } from 'react-native';

import { WalletCard } from '@/components/common/WalletCard';
import { Badge } from '@/components/ui/Badge';
import { colors, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

type MonthlySummaryCardProps = {
  month: number;
  totalPrice: number;
  activeCount: number;
  description: string;
};

/** 홈 상단 이번 달 총 구독료 — 박음질 테두리가 있는 지갑 모양 카드 */
export function MonthlySummaryCard({ month, totalPrice, activeCount, description }: MonthlySummaryCardProps) {
  return (
    <WalletCard style={styles.wallet}>
      <View style={styles.heading}>
        <Text style={styles.headingText}>{`${month}월 총 구독료`}</Text>
        <Badge label={`이용 중 ${activeCount}개`} tone="onWallet" />
      </View>
      <Text style={styles.total}>{formatWon(totalPrice)}</Text>
      <Text style={styles.description}>{description}</Text>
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
});
