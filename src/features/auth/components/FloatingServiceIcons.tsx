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

import { getServiceBrand } from '@/features/subscription/serviceBrands';
import { colors, fonts, radius } from '@/theme';

/** 지갑 안에 떠다니는 구독 아이콘 (장식). 크기를 달리해 앞뒤 거리감을 낸다 */
const FLOATERS = [
  { name: '넷플릭스', left: '4%', top: 16, size: 48, duration: 2800, delay: 0, rise: 7, tilt: -6 },
  { name: '스포티파이', left: '30%', top: 44, size: 40, duration: 3200, delay: 400, rise: 8, tilt: 5 },
  { name: 'YouTube Premium', left: '56%', top: 8, size: 44, duration: 3000, delay: 900, rise: 7, tilt: -4 },
  { name: '디즈니+', left: '80%', top: 46, size: 38, duration: 3400, delay: 1200, rise: 6, tilt: 5 },
] as const;

/** 아이콘이 떠다니는 영역 높이 */
const FLOAT_AREA = 96;

/** 지갑 카드 윗부분에 구독 아이콘이 천천히 떠다니는 영역 (로그인·회원가입 상단). 스크린리더는 건너뛴다 */
export function FloatingServiceIcons() {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.area}>
      {FLOATERS.map((f) => (
        <Floater key={f.name} {...f} />
      ))}
    </View>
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
  area: {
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
});
