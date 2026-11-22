import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { confirmDialog } from '@/features/my/utils/dialog';
import { deleteNotice } from '@/features/support/api/supportApi';
import { useIsAdmin, useNotice } from '@/features/support/hooks/useNotices';
import { NoticeDetailScreen } from '@/features/support/screens/NoticeDetailScreen';

/** 마이 > 공지사항 > 상세. 관리자면 수정·삭제 */
export default function NoticeDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const admin = useIsAdmin();
  const { notice, error, reload } = useNotice(id, admin);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string>();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/my/notices'));

  const remove = async () => {
    if (!(await confirmDialog('공지사항 삭제', '삭제한 공지는 되돌릴 수 없어요. 삭제할까요?', '삭제'))) return;
    setBusy(true);
    setActionError(undefined);
    try {
      await deleteNotice(id);
      goBack(); // 목록은 다시 보일 때 새로 불러온다
    } catch (e) {
      setActionError(e instanceof Error ? e.message : '삭제하지 못했어요.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <NoticeDetailScreen
      notice={notice}
      loadError={error?.message}
      // 서버는 없는(또는 비공개로 바뀐) 공지를 400 으로 준다
      notFound={error?.status === 400 || error?.status === 404}
      onRetry={() => void reload()}
      onBack={goBack}
      admin={admin === true}
      busy={busy}
      actionError={actionError}
      onEdit={() => router.push({ pathname: '/my/notices/write', params: { id } })}
      onDelete={() => void remove()}
    />
  );
}
