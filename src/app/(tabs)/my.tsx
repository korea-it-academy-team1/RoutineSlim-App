import { router } from 'expo-router';
import { useState } from 'react';

import { useAuthStore } from '@/features/auth/authStore';
import { useActiveSubscriptions } from '@/features/subscription/hooks/useSubscriptions';
import { withdrawUser } from '@/features/my/api/userApi';
import { useMyInfo } from '@/features/my/hooks/useMyInfo';
import { MyScreen, type MyMenu } from '@/features/my/screens/MyScreen';
import { confirmDialog, showMessage } from '@/features/my/utils/dialog';
import { formatNotification, slimDays } from '@/features/my/utils/myInfo';
import { useSavingsReport } from '@/features/report/hooks/useSavingsReport';
import { useCleanupItems } from '@/features/usage/hooks/useCleanupItems';
import { useUsageChecks } from '@/features/usage/hooks/useUsageChecks';
import { isCandidateLevel } from '@/features/usage/utils/usageLevels';
import { formatWon } from '@/utils/format';

export default function MyRoute() {
  const signOut = useAuthStore((state) => state.signOut);
  const { info, error, reload } = useMyInfo();
  const { subscriptions, loaded: subscriptionsLoaded } = useActiveSubscriptions();
  const { checks } = useUsageChecks();
  // 이용 중인 구독 중 '거의 안 씀'·'안 씀' 으로 체크한 수
  const usageCandidateCount = checks
    ? checks.filter((c) => isCandidateLevel(c.usageLevel) && subscriptions.some((s) => s.id === c.subscriptionId))
        .length
    : undefined;
  const { items: cleanupItems } = useCleanupItems();
  const { report: savingsReport } = useSavingsReport(); // 이번 달
  const [withdrawing, setWithdrawing] = useState(false);

  const handleLogout = async () => {
    await signOut(); // 메모리·기기 저장소의 회원 정보 삭제
    router.replace('/login'); // replace: 로그인 화면에서 뒤로 가기로 마이 탭에 돌아오지 않게
  };

  const handleWithdraw = async () => {
    if (withdrawing) return;
    const ok = await confirmDialog(
      '회원탈퇴',
      '탈퇴하면 등록한 구독과 설정을 더 이상 볼 수 없어요. 정말 탈퇴할까요?',
      '탈퇴',
    );
    if (!ok) return;

    setWithdrawing(true);
    try {
      await withdrawUser();
      await handleLogout();
    } catch (e) {
      showMessage('탈퇴하지 못했어요', e instanceof Error ? e.message : '잠시 후 다시 시도해 주세요.');
    } finally {
      setWithdrawing(false);
    }
  };

  const handlePressMenu = (menu: MyMenu) => {
    if (menu === 'profile') router.push('/my/profile');
    else if (menu === 'report') router.push('/my/report');
    else if (menu === 'subscriptions') router.push('/my/subscriptions');
    else if (menu === 'budget') router.push('/my/budget');
    else if (menu === 'notifications') router.push('/my/notifications');
    else if (menu === 'usage') router.push('/usage');
    else if (menu === 'cleanup') router.push('/my/cleanup');
    else if (menu === 'communityActivity') router.push('/my/community-activity');
    else if (menu === 'notices') router.push('/my/notices');
    else if (menu === 'contact') router.push('/my/contact');
    else if (menu === 'withdraw') void handleWithdraw();
    // 나머지 메뉴는 아직 화면이 없다
  };

  return (
    <MyScreen
      profile={
        info
          ? {
              name: info.name,
              email: info.email ?? '',
              slimDays: slimDays(info.createdAt),
            }
          : undefined
      }
      profileError={error?.message}
      onRetryProfile={reload}
      subscriptionCount={subscriptionsLoaded ? subscriptions.length : undefined}
      notificationLabel={info ? formatNotification(info.defaultNotificationDays, info.notificationTime) : undefined}
      budgetLabel={info ? (info.monthlyBudget ? formatWon(info.monthlyBudget) : '미설정') : undefined}
      usageCandidateCount={usageCandidateCount}
      cleanupCount={cleanupItems?.length}
      monthSavedAmount={savingsReport?.monthSavedAmount}
      monthCanceledCount={savingsReport?.monthCanceledCount}
      onPressMenu={handlePressMenu}
      onLogout={handleLogout}
    />
  );
}
