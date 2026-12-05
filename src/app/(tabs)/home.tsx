import { router } from 'expo-router';

import { useMyInfo } from '@/features/my/hooks/useMyInfo';
import { useHomeSubscriptions } from '@/features/subscription/hooks/useHomeSubscriptions';
import { HomeScreen } from '@/features/subscription/screens/HomeScreen';
import { getBudgetStatus } from '@/features/subscription/utils/budget';

export default function HomeRoute() {
  const { summary, loading, error, reload } = useHomeSubscriptions();
  // [월 예산 연계 - 권기쁨] 마이 > 월 예산 값으로 이번 달 구독료를 비교한다 (화면에 들어올 때마다 다시 불러온다)
  const { info } = useMyInfo();
  const budget = info && summary ? getBudgetStatus(summary.totalPrice, info.monthlyBudget) : undefined;

  return (
    <HomeScreen
      summary={summary}
      budget={budget}
      onPressBudget={() => router.push('/my/budget')}
      loading={loading}
      errorMessage={error?.message}
      onRetry={reload}
      onPressComparison={() => router.push('/usage')}
      onPressAddSubscription={() => router.push('/subscription/add')}
    />
  );
}
