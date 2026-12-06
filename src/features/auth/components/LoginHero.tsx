import { StyleSheet, Text, View } from 'react-native';

import { WalletCard } from '@/components/common/WalletCard';
import { colors, spacing, typography } from '@/theme';

import { FloatingServiceIcons } from './FloatingServiceIcons';

/** 로그인 상단 — 구독 아이콘이 떠다니는 지갑 */
export function LoginHero() {
  return (
    <WalletCard style={styles.wallet}>
      <FloatingServiceIcons />

      <View style={styles.texts}>
        <Text style={styles.eyebrow}>루틴슬림</Text>
        <Text accessibilityRole="header" style={styles.title}>
          흩어진 구독, 한 지갑에
        </Text>
        <Text style={styles.subtitle}>결제일은 미리 알려 주고, 안 쓰는 구독은 찾아 드려요</Text>
      </View>
    </WalletCard>
  );
}

const styles = StyleSheet.create({
  wallet: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  texts: {
    gap: 6,
  },
  eyebrow: {
    ...typography.body13Medium,
    color: colors.onWallet,
  },
  title: {
    ...typography.headline,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: colors.white,
  },
  subtitle: {
    ...typography.body14Regular,
    color: colors.onWallet,
  },
});
