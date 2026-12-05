import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, radius, typography } from '@/theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

type ButtonProps = Omit<PressableProps, 'style'> & {
  title: string;
  /** 제목 왼쪽 아이콘 */
  icon?: ReactNode;
  /** 제목 오른쪽 아이콘 (예: ›). 다른 화면으로 넘어가는 보조 버튼에 붙인다 */
  trailingIcon?: ReactNode;
  /** lg: 56px (온보딩·로그인 등 화면의 주 액션), md: 48px (화면 하단·카드 안 액션) */
  size?: 'md' | 'lg';
  /**
   * primary: 지갑 가죽색(짙은 회색) 주 버튼 — 한 화면에 하나
   * secondary: 연회색 보조 버튼
   * danger: 삭제처럼 되돌릴 수 없는 동작
   */
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
};

export function Button({
  title,
  icon,
  trailingIcon,
  size = 'lg',
  variant = 'primary',
  disabled,
  style,
  titleStyle,
  ...rest
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        size === 'md' && styles.md,
        VARIANT_STYLES[variant].container,
        pressed && VARIANT_STYLES[variant].pressed,
        pressed && styles.pressedScale,
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {icon}
      <Text
        style={[
          styles.title,
          size === 'md' && styles.titleMd,
          VARIANT_STYLES[variant].title,
          disabled && styles.titleDisabled,
          titleStyle,
        ]}
      >
        {title}
      </Text>
      {trailingIcon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    flexDirection: 'row',
    gap: 4,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  md: {
    height: 48,
    borderRadius: radius.md,
  },
  // 눌림은 투명도 대신 색 한 단계 + 살짝 작아지기 (레이아웃은 그대로)
  pressedScale: {
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    backgroundColor: colors.buttonDisabled,
  },
  title: {
    ...typography.buttonMd,
  },
  titleMd: {
    ...typography.settingsTitle,
  },
  titleDisabled: {
    color: colors.buttonDisabledText,
  },
});

const VARIANT_STYLES: Record<ButtonVariant, { container: ViewStyle; pressed: ViewStyle; title: TextStyle }> = {
  primary: {
    container: { backgroundColor: colors.ink },
    pressed: { backgroundColor: colors.inkPressed },
    title: { color: colors.white },
  },
  secondary: {
    container: { backgroundColor: colors.surfaceButton },
    pressed: { backgroundColor: colors.surfaceButtonPressed },
    title: { color: colors.ink },
  },
  danger: {
    container: { backgroundColor: colors.dangerSoft },
    pressed: { backgroundColor: colors.dangerSoftPressed },
    title: { color: colors.danger },
  },
};
