import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, shadows, spacing } from '@/theme';

type WalletCardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * 박음질 테두리가 있는 짙은 지갑 카드. 화면마다 가장 중요한 숫자 하나에만 쓴다
 * (홈 이번 달 총액, 통계 월 총액, 마이 해지 절약 리포트)
 */
export function WalletCard({ children, style }: WalletCardProps) {
  return (
    <LinearGradient colors={[colors.walletTop, colors.walletBottom]} style={[styles.wallet, style]}>
      <View pointerEvents="none" style={styles.stitch} />
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wallet: {
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.xxl,
    paddingBottom: 22,
    borderRadius: 22,
    ...shadows.wallet,
  },
  // 지갑 가장자리 박음질 (안쪽 8px, 바깥 radius 22 - 8 + 1)
  stitch: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    right: spacing.sm,
    bottom: spacing.sm,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.walletStitch,
    borderRadius: 15,
  },
});
