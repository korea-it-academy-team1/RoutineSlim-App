import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

type TextFieldProps = TextInputProps & {
  label: string;
  leftIcon?: ReactNode;
  rightAccessory?: ReactNode;
  /** 입력칸 아래 안내 문구 (예: 8자 이상 입력해 주세요). 스크린리더는 힌트로 읽는다 */
  helper?: string;
};

export function TextField({ label, leftIcon, rightAccessory, helper, style, ...inputProps }: TextFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.field}>
        {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}
        <TextInput
          placeholderTextColor={colors.textPlaceholder}
          accessibilityLabel={label}
          accessibilityHint={helper}
          style={[styles.input, style]}
          {...inputProps}
        />
        {rightAccessory}
      </View>
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 7,
  },
  helper: {
    ...typography.caption12,
    paddingLeft: spacing.xs,
    color: colors.textSecondary,
  },
  label: {
    ...typography.label,
    lineHeight: 16,
    color: colors.textLabel,
    paddingLeft: spacing.xs,
  },
  field: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.lg,
    paddingRight: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
  },
  iconSlot: {
    width: 18,
    alignItems: 'center',
  },
  input: {
    ...typography.input,
    flex: 1,
    alignSelf: 'stretch',
    color: colors.textPrimary,
    padding: 0,
  },
});
