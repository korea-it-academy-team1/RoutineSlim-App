import { StyleSheet, Text, View } from 'react-native';

import PlusIcon from '@/assets/icons/plus-muted.svg';
import { WalletCard } from '@/components/common/WalletCard';
import { colors, radius, spacing, typography } from '@/theme';

/** 아직 카드가 꽂히지 않은 지갑 칸 (장식). 로그인 화면의 꽂힌 카드와 같은 자리 */
const EMPTY_SLOTS = [
  { inset: 34, top: 4 },
  { inset: 24, top: 32 },
  { inset: 14, top: 60 },
] as const;

/** 칸이 지갑 위로 올라와 보이는 높이 */
const SLOTS_AREA = 100;

/** 회원가입 상단 — 비어 있는 새 지갑 */
export function SignupHero() {
  const front = EMPTY_SLOTS[EMPTY_SLOTS.length - 1];

  return (
    <View style={styles.container}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
        {EMPTY_SLOTS.map(({ inset, top }) => (
          <View key={top} style={[styles.slot, { left: inset, right: inset, top }]} />
        ))}
        <View style={[styles.slotLabel, { left: front.inset, right: front.inset, top: front.top }]}>
          <PlusIcon width={16} height={16} />
          <Text allowFontScaling={false} style={styles.slotLabelText}>
            첫 구독 자리
          </Text>
        </View>
      </View>

      <WalletCard style={styles.wallet}>
        <Text style={styles.eyebrow}>새 지갑</Text>
        <Text accessibilityRole="header" style={styles.title}>
          구독을 담을 지갑 만들기
        </Text>
        <Text style={styles.subtitle}>가입하면 흩어진 구독을 한곳에서 관리해요</Text>
      </WalletCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: SLOTS_AREA,
  },
  slot: {
    position: 'absolute',
    height: 80,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.slotStitch,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
  },
  slotLabel: {
    position: 'absolute',
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  slotLabelText: {
    ...typography.body13Medium,
    color: colors.textSecondary,
  },
  wallet: {
    gap: spacing.xs,
    paddingTop: 22,
    paddingBottom: 22,
  },
  eyebrow: {
    ...typography.body13Medium,
    color: colors.onWallet,
  },
  title: {
    ...typography.headline,
    letterSpacing: -0.5,
    color: colors.white,
  },
  subtitle: {
    ...typography.body14Regular,
    color: colors.onWallet,
  },
});
