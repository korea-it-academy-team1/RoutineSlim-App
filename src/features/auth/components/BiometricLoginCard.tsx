import { Pressable, StyleSheet, Text, View } from 'react-native';

import ChevronRight from '@/assets/icons/chevron-right-light.svg';
import FaceId from '@/assets/icons/face-id-ink.svg';
import { colors, radius, spacing, typography } from '@/theme';

type BiometricLoginCardProps = {
  onPress: () => void;
};

export function BiometricLoginCard({ onPress }: BiometricLoginCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <View style={styles.iconBox}>
        <FaceId width={19.8} height={19.8} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>생체 인증으로 빠르게 시작</Text>
        <Text style={styles.description}>Face ID · 지문으로 1초 로그인</Text>
      </View>
      <ChevronRight width={7.9} height={13.9} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 무채색 카드 (브랜드 색이 아닌 보조 로그인 방법)
  container: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: 10,
    paddingRight: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.backgroundMuted,
  },
  pressed: {
    backgroundColor: colors.surfaceButtonPressed,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  title: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  description: {
    ...typography.caption12,
    color: colors.textSecondary,
  },
});
