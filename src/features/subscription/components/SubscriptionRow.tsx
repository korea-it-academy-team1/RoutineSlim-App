import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { colors, spacing, typography } from '@/theme';
import { diffInDays, todayKey, type DateKey } from '@/utils/date';
import { formatMonthDay, formatWon } from '@/utils/format';

import type { Subscription } from '../types';
import { ServiceLogoView } from './ServiceLogoView';

type SubscriptionRowProps = {
  subscription: Subscription;
  /** 예: '일시정지'. 있으면 금액 아래에 배지로 표시 (D-day 보다 우선) */
  badge?: string;
  /** 다음 결제일까지 남은 날을 D-day 배지로 표시 (이용 중·체험판 구독만) */
  showDDay?: boolean;
  /** D-day 기준 날짜. 기본값은 기기 날짜 */
  today?: DateKey;
  /** lg: 바텀시트 등에서 쓰는 큰 행 (로고 42px, 이름 14px) */
  size?: 'md' | 'lg';
  onPress?: () => void;
};

/** 이 날 수 이하로 남으면 짙은 배지 (임박), 그보다 멀면 회색 */
const URGENT_DAYS = 3;

/** D-day 배지 문구·색. 결제일이 지났거나 이용 중이 아니면 null */
function dDayBadge(subscription: Subscription, today: DateKey) {
  if (subscription.status !== 'ACTIVE' && subscription.status !== 'TRIAL') return null;
  const days = diffInDays(today, subscription.nextBillingDate);
  if (days < 0) return null;
  return { label: days === 0 ? 'D-Day' : `D-${days}`, tone: days <= URGENT_DAYS ? ('strong' as const) : ('neutral' as const) };
}

const CYCLE_LABEL: Record<Subscription['cycle'], string> = {
  weekly: '매주',
  monthly: '매월',
  yearly: '매년',
};

export function SubscriptionRow({
  subscription,
  badge,
  showDDay = false,
  today = todayKey(),
  size = 'md',
  onPress,
}: SubscriptionRowProps) {
  const { name, logo, price, nextBillingDate, cycle } = subscription;
  const dDay = !badge && showDDay ? dDayBadge(subscription, today) : null;

  return (
    <Pressable accessibilityRole="button" disabled={!onPress} onPress={onPress} style={styles.container}>
      <ServiceLogoView logo={logo} size={size} />
      <View style={styles.info}>
        <Text style={[styles.name, size === 'lg' && styles.nameLg]} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {`${formatMonthDay(nextBillingDate)} 결제 · ${CYCLE_LABEL[cycle]}`}
        </Text>
      </View>
      <View style={styles.payment}>
        <Text style={styles.price}>{formatWon(price)}</Text>
        {badge ? <Badge label={badge} tone="neutral" /> : null}
        {dDay ? <Badge label={dDay.label} tone={dDay.tone} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    ...typography.listTitle,
    color: colors.textTitle,
  },
  nameLg: {
    ...typography.listTitleLg,
  },
  meta: {
    ...typography.meta,
    color: colors.textSubtle,
  },
  payment: {
    alignItems: 'flex-end',
    gap: 5,
  },
  price: {
    ...typography.listAmount,
    color: colors.textTitle,
  },
});
