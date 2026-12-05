import { StyleSheet, Text, View } from 'react-native';

import { WalletCard } from '@/components/common/WalletCard';
import { getServiceBrand } from '@/features/subscription/serviceBrands';
import { colors, fonts, radius, spacing, typography } from '@/theme';

type LoginHeroProps = {
  savingsAmount: string;
};

/** 지갑에 꽂힌 구독 카드 (장식). 윗줄만 보인다 */
const TUCKED_CARDS = [
  { name: '넷플릭스', price: '17,000원', inset: 34, top: 4 },
  { name: 'iCloud+', price: '1,100원', inset: 24, top: 40 },
  { name: '스포티파이', price: '10,900원', inset: 14, top: 76 },
] as const;

/** 카드가 지갑 위로 올라와 보이는 높이 */
const CARDS_AREA = 120;

/** 로그인 상단 — 구독 카드가 꽂힌 지갑 */
export function LoginHero({ savingsAmount }: LoginHeroProps) {
  return (
    <View style={styles.container}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
        {TUCKED_CARDS.map(({ name, price, inset, top }) => (
          <TuckedCard key={name} name={name} price={price} style={{ left: inset, right: inset, top }} />
        ))}
      </View>

      <WalletCard style={styles.wallet}>
        <Text style={styles.brand}>루틴슬림</Text>
        <Text accessibilityRole="header" style={styles.title}>
          흩어진 구독, 한 지갑에
        </Text>
        <Text style={styles.subtitle}>{`로그인하고 이번 달 ${savingsAmount}원을 확인하세요`}</Text>
      </WalletCard>
    </View>
  );
}

function TuckedCard({ name, price, style }: { name: string; price: string; style: { left: number; right: number; top: number } }) {
  const { logo } = getServiceBrand(name);
  const dark = isDark(logo.background);
  const textColor = dark ? colors.white : colors.textPrimary;

  return (
    <View style={[styles.card, style, { backgroundColor: logo.background }]}>
      <View style={[styles.mark, { backgroundColor: dark ? colors.onWalletChip : colors.white }]}>
        {logo.kind === 'text' ? (
          <Text allowFontScaling={false} style={[styles.markText, { color: logo.color }]}>
            {logo.text}
          </Text>
        ) : (
          <logo.Icon width={16} height={16} />
        )}
      </View>
      <Text allowFontScaling={false} style={[styles.cardName, { color: textColor }]}>
        {name}
      </Text>
      <Text allowFontScaling={false} style={[styles.cardPrice, { color: textColor }]}>
        {price}
      </Text>
    </View>
  );
}

/** 카드 배경이 어두우면 흰 글자 */
function isDark(hex: string) {
  const value = parseInt(hex.replace('#', ''), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
}

const styles = StyleSheet.create({
  container: {
    paddingTop: CARDS_AREA,
  },
  card: {
    position: 'absolute',
    height: 96,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: spacing.sm,
    paddingHorizontal: 14,
    borderRadius: radius.lg,
  },
  mark: {
    width: 26,
    height: 26,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markText: {
    fontSize: 14,
    fontFamily: fonts.bold,
  },
  cardName: {
    flex: 1,
    fontSize: 14,
    lineHeight: 26,
    fontFamily: fonts.semibold,
  },
  cardPrice: {
    fontSize: 14,
    lineHeight: 26,
    fontFamily: fonts.bold,
    fontVariant: ['tabular-nums'],
  },
  wallet: {
    gap: 6,
    paddingBottom: spacing.xxl,
  },
  brand: {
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
    fontVariant: ['tabular-nums'],
  },
});
