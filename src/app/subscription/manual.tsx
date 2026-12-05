import { router } from 'expo-router';
import { useState } from 'react';

import {
  createSubscription,
  getSubscription,
  updateSubscription,
} from '@/features/subscription/api/subscriptionApi';
import { useMyInfo } from '@/features/my/hooks/useMyInfo';
import { CATEGORY_ID } from '@/features/subscription/categories';
import { useActiveSubscriptions } from '@/features/subscription/hooks/useSubscriptions';
import {
  ManualSubscriptionScreen,
  type SubscriptionDraft,
} from '@/features/subscription/screens/ManualSubscriptionScreen';
import { BILLING_CYCLE_DTO } from '@/features/subscription/utils/billingForm';

/*
 * 직접 입력 → 저장
 * - [중복 구독 안내 - 권기쁨] 같은 이름의 구독이 있으면 화면에서 '기존 구독 업데이트 / 그래도 새로 등록' 을 고른다
 *   업데이트를 고르면 그 구독의 이름·카테고리·금액·주기·시작일을 바꾸고 (PUT), 나머지 설정은 그대로 둔다
 * - 아니면 새로 등록 (POST)
 */
export default function ManualSubscriptionRoute() {
  const { subscriptions } = useActiveSubscriptions();
  const { info } = useMyInfo();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/subscription/add'));

  const submit = async (draft: SubscriptionDraft) => {
    setSubmitting(true);
    setErrorMessage(undefined);
    try {
      const common = {
        name: draft.name,
        categoryId: CATEGORY_ID[draft.category],
        amount: draft.price,
        billingCycle: BILLING_CYCLE_DTO[draft.cycle],
        startDate: draft.startDate,
      };

      if (draft.existingId) {
        const current = await getSubscription(draft.existingId);
        await updateSubscription(draft.existingId, {
          ...common,
          presetId: current.presetId,
          cardId: current.cardId,
          currency: current.currency,
          cycleInterval: current.cycleInterval,
          trialEndDate: current.trialEndDate,
          notifyEnabled: current.notifyEnabled,
          notifyDaysBefore: current.notifyDaysBefore,
          memo: draft.memo ?? current.memo,
        });
      } else {
        await createSubscription({ ...common, memo: draft.memo ?? null });
      }
      router.dismissTo('/home'); // 홈은 다시 보일 때 구독 목록을 새로 불러온다
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : '구독을 저장하지 못했어요.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ManualSubscriptionScreen
      subscriptions={subscriptions}
      monthlyBudget={info?.monthlyBudget}
      onBack={goBack}
      onSubmit={submit}
      submitting={submitting}
      errorMessage={errorMessage}
    />
  );
}
