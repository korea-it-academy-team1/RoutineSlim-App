import { StyleSheet, Text, View } from 'react-native';

import { WalletCard } from '@/components/common/WalletCard';
import { colors, spacing, typography } from '@/theme';

import { FloatingServiceIcons } from './FloatingServiceIcons';

/** 회원가입 상단 — 구독 아이콘이 떠다니는 새 지갑 */
export function SignupHero() {
  return (
    <WalletCard style={styles.wallet}>
      <FloatingServiceIcons />

      <View style={styles.texts}>
        <Text style={styles.eyebrow}>새 지갑</Text>
        <Text accessibilityRole="header" style={styles.title}>
          구독을 담을 지갑 만들기
        </Text>
        <Text style={styles.subtitle}>가입하면 흩어진 구독을 한곳에서 관리해요</Text>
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
