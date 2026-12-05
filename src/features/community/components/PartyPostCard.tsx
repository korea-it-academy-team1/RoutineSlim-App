import { Pressable, StyleSheet, Text, View } from 'react-native';

import MessageCircleIcon from '@/assets/icons/message-circle.svg';
import UsersIcon from '@/assets/icons/users.svg';
import { Badge } from '@/components/ui/Badge';
import { getServiceBrand } from '@/features/subscription/serviceBrands';
import { colors, radius, shadows, spacing, typography } from '@/theme';
import { formatTimeAgo, formatWon } from '@/utils/format';

import type { PartyPost } from '../types';

type PartyPostCardProps = {
  post: PartyPost;
  now?: string;
  onPress?: () => void;
};

export function PartyPostCard({ post, now, onPress }: PartyPostCardProps) {
  const recruiting = post.status === 'recruiting';
  const accent = getServiceBrand(post.serviceName).accent;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.tags}>
        <Badge label={post.serviceName} palette={{ background: accent.soft, text: colors.textPrimary }} />
        <Badge label={recruiting ? '모집 중' : '모집 완료'} tone={recruiting ? 'positive' : 'neutral'} />
      </View>

      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.description}>{post.description}</Text>

      <View style={styles.partyRow}>
        <UsersIcon width={16} height={16} />
        {/* 좌석 칸: 찬 자리는 서비스 대표색, 빈자리는 점선 */}
        <View style={styles.seats} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {Array.from({ length: post.maxMembers }, (_, i) => (
            <View
              key={i}
              style={[styles.seat, i < post.currentMembers ? { backgroundColor: accent.color } : styles.seatEmpty]}
            />
          ))}
        </View>
        <Text
          style={styles.members}
          accessibilityLabel={`${post.maxMembers}명 중 ${post.currentMembers}명 참여`}
        >{`${post.currentMembers}/${post.maxMembers}명`}</Text>
        <Text style={styles.price}>{formatWon(post.pricePerMember)}</Text>
        <Text style={styles.priceUnit}>/ 월·인</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>{`${post.authorName} · ${formatTimeAgo(post.createdAt, now)}`}</Text>
        <MessageCircleIcon width={13} height={13} />
        <Text style={styles.comments}>{` ${post.commentCount}`}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.white,
    ...shadows.card,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
    opacity: 0.92,
  },
  tags: {
    flexDirection: 'row',
    gap: 6,
  },
  title: {
    ...typography.postTitle,
    fontSize: 16,
    marginTop: spacing.xs,
    color: colors.textTitle,
  },
  description: {
    ...typography.body13,
    color: colors.textSecondary,
  },
  partyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 6,
  },
  seats: {
    flexDirection: 'row',
    gap: 3,
  },
  seat: {
    width: 18,
    height: 12,
    borderRadius: 3,
  },
  seatEmpty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.slotStitch,
  },
  members: {
    ...typography.captionSmBold,
    flex: 1,
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  price: {
    ...typography.postTitle,
    fontSize: 17,
    color: colors.textTitle,
    fontVariant: ['tabular-nums'],
  },
  priceUnit: {
    ...typography.micro,
    color: colors.textSubtle,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  meta: {
    ...typography.micro,
    flex: 1,
    color: colors.textSubtle,
    marginRight: spacing.xs,
  },
  comments: {
    ...typography.micro,
    color: colors.textSubtle,
  },
});
