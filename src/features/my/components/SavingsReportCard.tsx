import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WalletCard } from '@/components/common/WalletCard';
import { colors, radius, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

type SavingsReportCardProps = {
  savedAmount: number;
  cancelledCount: number;
  onPressReport?: () => void;
};

/** 마이 탭 해지 절약 리포트 — 지갑 카드 */
export function SavingsReportCard({ savedAmount, cancelledCount, onPressReport }: SavingsReportCardProps) {
  return (
    <WalletCard style={styles.wallet}>
      <View style={styles.texts}>
        <Text style={styles.label}>해지 절약 리포트</Text>
        <Text style={styles.amount}>{`${formatWon(savedAmount)} 감량`}</Text>
        <Text style={styles.label}>{`이번 달 정리한 구독 ${cancelledCount}개`}</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onPressReport}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>리포트 보기</Text>
      </Pressable>
    </WalletCard>
  );
}

const styles = StyleSheet.create({
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 22,
    paddingLeft: spacing.xxl,
    paddingRight: 22,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  label: {
    ...typography.body13,
    color: colors.onWallet,
  },
  amount: {
    ...typography.amount26,
    lineHeight: 34,
    letterSpacing: -0.5,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  button: {
    height: 44,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  pressed: {
    backgroundColor: colors.surfaceButton,
  },
  buttonText: {
    ...typography.label14,
    color: colors.ink,
  },
});
