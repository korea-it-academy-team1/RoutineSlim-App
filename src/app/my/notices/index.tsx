import { router } from 'expo-router';

import { useIsAdmin, useNotices } from '@/features/support/hooks/useNotices';
import { NoticeListScreen } from '@/features/support/screens/NoticeListScreen';

/** 마이 > 공지사항 목록. 관리자면 비공개 포함 + 작성 버튼 */
export default function NoticeListRoute() {
  const admin = useIsAdmin();
  const { notices, error, reload } = useNotices(admin);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/my'));

  return (
    <NoticeListScreen
      notices={notices}
      loadError={error?.message}
      onRetry={() => void reload()}
      onBack={goBack}
      onPressNotice={(id) => router.push({ pathname: '/my/notices/[id]', params: { id } })}
      admin={admin === true}
      onWrite={() => router.push('/my/notices/write')}
    />
  );
}
