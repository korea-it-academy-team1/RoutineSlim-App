import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

import type { Subscription } from '../types';
import type { BillingCycle } from '../utils/billingForm';
import { getBudgetStatus, toMonthlyAmount } from '../utils/budget';

/*
 * [월 예산 연계 - 권기쁨] 구독을 추가(또는 기존 구독을 수정)하면 월 예산이 어떻게 되는지 알려 준다
 * - 예산이 없거나 금액을 아직 안 넣었으면 아무것도 안 보인다
 * - 예산을 넘으면 빨간 안내, 80% 이상이면 주황 안내, 그 밖에는 남는 금액만 짧게
 * 저장을 막지는 않는다 (사용자가 알고 등록하도록 안내만)
 */
type BudgetImpactNoticeProps = {
  monthlyBudget: number | null | undefined;
  /** 지금 이용 중인 구독 (ACTIVE 의 monthlyPrice 합이 지금 구독료) */
  subscriptions: Subscription[];
  price: number;
  cycle: BillingCycle;
  /** 기존 구독을 수정하는 경우 그 구독 (지금 구독료에서 빼고 계산) */
  replacingId?: string;
};

export function BudgetImpactNotice({ monthlyBudget, subscriptions, price, cycle, replacingId }: BudgetImpactNoticeProps) {
  if (!monthlyBudget || price <= 0) return null;

  const current = subscriptions
    .filter((s) => s.status === 'ACTIVE' && s.id !== replacingId)
    .reduce((sum, s) => sum + s.monthlyPrice, 0);
  const after = getBudgetStatus(current + toMonthlyAmount(price, cycle), monthlyBudget);
  if (!after) return null;

  const tone =
    after.level === 'over'
      ? { bg: colors.dangerSoft, fg: colors.danger }
      : after.level === 'warn'
        ? { bg: colors.warningSoft, fg: colors.warning }
        : { bg: colors.surfaceButton, fg: colors.textPrimary };

  const message =
    after.level === 'over'
      ? `이 구독을 더하면 월 예산(${formatWon(monthlyBudget)})을 ${formatWon(after.over)} 넘어요.`
      : after.level === 'warn'
        ? `이 구독을 더하면 월 예산의 ${Math.round(after.ratio * 100)}%를 써요. ${formatWon(after.remaining)} 남아요.`
        : `이 구독을 더해도 월 예산이 ${formatWon(after.remaining)} 남아요.`;

  return (
    <View style={[styles.box, { backgroundColor: tone.bg }]} accessibilityRole="alert">
      <Text style={[styles.text, { color: tone.fg }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  text: {
    ...typography.captionSm,
  },
});
