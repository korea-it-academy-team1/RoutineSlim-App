import { useEffect } from 'react';
import { StyleSheet, Text, View, type DimensionValue } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { WalletCard } from '@/components/common/WalletCard';
import { getServiceBrand } from '@/features/subscription/serviceBrands';
import { colors, fonts, radius, spacing, typography } from '@/theme';

/** 지갑 안에 떠다니는 구독 아이콘 (장식). 크기가 작을수록 뒤에 있는 것처럼 흐리게 */
const FLOATERS = [
  { name: '넷플릭스', left: '4%', top: 16, size: 48, duration: 2800, delay: 0, rise: 7, tilt: -6 },
  { name: '스포티파이', left: '30%', top: 44, size: 40, duration: 3200, delay: 400, rise: 8, tilt: 5 },
  { name: 'YouTube Premium', left: '56%', top: 8, size: 44, duration: 3000, delay: 900, rise: 7, tilt: -4 },
  { name: '디즈니+', left: '80%', top: 46, size: 38, duration: 3400, delay: 1200, rise: 6, tilt: 5 },
] as const;

/** 아이콘이 떠다니는 영역 높이 */
const FLOAT_AREA = 96;

/** 로그인 상단 — 구독 아이콘이 떠다니는 큰 지갑 */
export function LoginHero() {
  return (
    <WalletCard style={styles.wallet}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.floatArea}>
        {FLOATERS.map((f) => (
          <Floater key={f.name} {...f} />
        ))}
      </View>

      <View style={styles.texts}>
        <Text style={styles.brand}>루틴슬림</Text>
        <Text accessibilityRole="header" style={styles.title}>
          흩어진 구독, 한 지갑에
        </Text>
        <Text style={styles.subtitle}>결제일은 미리 알려 주고, 안 쓰는 구독은 찾아 드려요</Text>
      </View>
    </WalletCard>
  );
}

type FloaterProps = {
  name: string;
  left: DimensionValue;
  top: number;
  size: number;
  duration: number;
  delay: number;
  rise: number;
  tilt: number;
};

/** 위아래로 천천히 떠오르며 살짝 기우는 아이콘. 동작 줄이기 설정이면 멈춰 있다 */
function Floater({ name, left, top, size, duration, delay, rise, tilt }: FloaterProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0.5);

  useEffect(() => {
    if (reduceMotion) return;
    progress.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true),
    );
    return () => cancelAnimation(progress);
  }, [reduceMotion, delay, duration, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: (0.5 - progress.value) * 2 * rise },
      { rotate: `${(progress.value - 0.5) * 2 * tilt}deg` },
    ],
  }));

  const { logo } = getServiceBrand(name);
  // 서비스 로고 표의 크기(36px 칸 기준)를 아이콘 크기에 맞춰 키운다 — 가로로 긴 로고도 같은 비율로
  const iconSize = logo.kind === 'icon' ? (logo.size / 36) * size : 0;

  return (
    <Animated.View
      style={[
        styles.floater,
        { left, top, width: size, height: size, borderRadius: size * 0.28, backgroundColor: logo.background },
        animatedStyle,
      ]}
    >
      {logo.kind === 'text' ? (
        <Text allowFontScaling={false} style={[styles.floaterText, { color: logo.color, fontSize: size * 0.42 }]}>
          {logo.text}
        </Text>
      ) : (
        <logo.Icon width={iconSize} height={iconSize} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wallet: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  floatArea: {
    height: FLOAT_AREA,
  },
  floater: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.onWalletChip,
    borderRadius: radius.md,
  },
  floaterText: {
    fontFamily: fonts.bold,
  },
  texts: {
    gap: 6,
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
  },
});
