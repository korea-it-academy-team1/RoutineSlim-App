import { Pressable, StyleSheet, Text, View } from 'react-native';

import ProfileUserIcon from '@/assets/icons/profile-user.svg';
import { colors, radius, shadows, spacing, typography } from '@/theme';

type ProfileCardProps = {
  name: string;
  email: string;
  slimDays: number;
  onPressEdit?: () => void;
};

export function ProfileCard({ name, email, slimDays, onPressEdit }: ProfileCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <ProfileUserIcon width={20.6} height={22} />
        </View>
        <View style={styles.texts}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email} numberOfLines={1}>
            {email}
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{`슬림 ${slimDays}일째`}</Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onPressEdit}
        style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
      >
        <Text style={styles.editText}>프로필 편집</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.white,
    ...shadows.card,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceButton,
  },
  texts: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...typography.profileName,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  email: {
    ...typography.body13,
    color: colors.textSecondary,
  },
  badge: {
    alignSelf: 'flex-start',
    height: 24,
    paddingHorizontal: spacing.sm,
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceButton,
  },
  badgeText: {
    ...typography.caption12Bold,
    color: colors.textSecondary,
  },
  // 보조 버튼 (연회색, Button secondary 와 같은 색)
  editButton: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceButton,
  },
  pressed: {
    backgroundColor: colors.surfaceButtonPressed,
  },
  editText: {
    ...typography.label14,
    color: colors.ink,
  },
});
