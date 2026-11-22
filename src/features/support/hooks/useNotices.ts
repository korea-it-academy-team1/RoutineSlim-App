/**
 * 공지사항 불러오기 훅 — [구현 예정] 서버 연결 전이라 지금은 더미 데이터를 바로 읽는다(로딩·오류 없음).
 * 각 훅의 TODO 를 보고 supportApi.ts 의 함수로 바꾼다. 참고할 만한 기존 훅: src/features/usage/hooks/useCleanupItems.ts
 */
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { ApiError } from '@/api/client';

import type { NoticeDto } from '../api/supportApi';
import { DUMMY_IS_ADMIN, dummyNoticeStore } from '../dummy/dummyNotices';

/**
 * 관리자 여부. 확인 전에는 null.
 * 관리자면 공지사항 화면에 작성·수정·삭제와 비공개 공지가 보인다. 실제 권한 검사는 서버가 한다(403).
 *
 * TODO: getIsAdmin() 으로 바꾼다
 *  - 처음 값은 null (확인 전) → 응답이 오면 true / false
 *  - 요청이 실패하면 일반 회원으로 본다 (false)
 *  - 화면을 벗어난 뒤 응답이 오면 setState 하지 않게 useEffect 정리 함수에서 막는다
 */
export function useIsAdmin(): boolean | null {
  return DUMMY_IS_ADMIN;
}

/**
 * 공지사항 목록. 관리자면 비공개 포함. notices 는 처음 불러오기 전에는 null (화면이 로딩 표시).
 *
 * TODO: 더미 대신 서버에서 불러온다
 *  - admin 이 null(확인 전)이면 아무것도 하지 않고 기다린다
 *  - admin 이면 getAdminNotices(), 아니면 getNotices()
 *  - 화면에 들어올 때마다 다시 불러온다 (작성·수정·삭제 후 돌아왔을 때 목록이 바뀌어야 함) → 지금처럼 useFocusEffect
 *  - 실패하면 error 에 담는다. ApiError 가 아니면 new ApiError('UNKNOWN', '공지사항을 불러오지 못했어요.', 0)
 *  - 다시 불러올 때는 error 를 먼저 지운다 (화면의 [다시 시도] 가 reload 를 부른다)
 */
export function useNotices(admin: boolean | null) {
  const [notices, setNotices] = useState<NoticeDto[] | null>(null);
  // 더미는 실패하지 않아 setError 를 쓰지 않는다. 서버 연결 때 실패하면 여기에 담는다
  const [error] = useState<ApiError | null>(null);

  const load = useCallback(() => {
    if (admin === null) return;
    setNotices(dummyNoticeStore.list(admin));
  }, [admin]);

  useFocusEffect(load);

  return { notices, error, reload: load };
}

/**
 * 공지사항 1건. 관리자면 비공개 공지도 연다. notice 는 불러오는 중이면 null.
 * 상세 화면은 error.status 가 400 이면 '찾을 수 없어요' 를 보여 준다.
 *
 * TODO: 더미 대신 서버에서 불러온다
 *  - admin 이 null 이면 기다린다 (작성 화면은 일부러 null 을 넘겨서 요청하지 않는다)
 *  - admin 이면 getAdminNotice(id), 아니면 getNotice(id)
 *  - 화면에 들어올 때마다 다시 불러온다 (수정하고 돌아오면 바뀐 내용이 보여야 함)
 *  - 실패하면 notice 는 null, error 에 ApiError
 */
export function useNotice(id: string, admin: boolean | null) {
  const [notice, setNotice] = useState<NoticeDto | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const load = useCallback(() => {
    if (admin === null) return;
    try {
      setNotice(dummyNoticeStore.find(id, admin));
      setError(null);
    } catch (e) {
      setNotice(null);
      setError(e as ApiError);
    }
  }, [id, admin]);

  useFocusEffect(load);

  return { notice, error, reload: load };
}
