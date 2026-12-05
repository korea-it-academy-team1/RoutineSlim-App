import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type SectionHeaderProps = {
  title: string;
  trailing?: string;
  onPressTrailing?: () => void;
};

export function SectionHeader({ title, trailing, onPressTrailing }: SectionHeaderProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {trailing ? (
        <Pressable
          accessibilityRole={onPressTrailing ? 'button' : undefined}
          disabled={!onPressTrailing}
          onPress={onPressTrailing}
          style={onPressTrailing ? styles.trailingButton : undefined}
        >
          <Text style={styles.trailing}>{trailing}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...typography.sectionTitle,
    color: colors.textTitle,
  },
  // 누를 수 있으면 터치 영역 44 — 음수 여백으로 헤더 높이·글자 위치는 그대로 둔다
  trailingButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    marginVertical: -10,
    marginRight: -spacing.sm,
  },
  trailing: {
    ...typography.captionSm,
    color: colors.textSecondary,
  },
});
