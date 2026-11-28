/**
 * 공지사항 불러오기 훅
 */
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/api/client';

import {
  getAdminNotice,
  getAdminNotices,
  getIsAdmin,
  getNotice,
  getNotices,
  type NoticeDto,
} from '../api/supportApi';

/**
 * 관리자 여부. 확인 전에는 null.
 * 관리자면 공지사항 화면에 작성·수정·삭제와 비공개 공지가 보인다. 실제 권한 검사는 서버가 한다(403).
 */
export function useIsAdmin(): boolean | null {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    getIsAdmin()
      .then((admin) => {
        if (!cancelled) setIsAdmin(admin);
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return isAdmin;
}

/**
 * 공지사항 목록. 관리자면 비공개 포함. notices 는 처음 불러오기 전에는 null (화면이 로딩 표시).
 */
export function useNotices(admin: boolean | null) {
  const [notices, setNotices] = useState<NoticeDto[] | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const fetchNotices = useCallback(async (isAdmin: boolean) => {
    setError(null);
    return isAdmin ? getAdminNotices() : getNotices();
  }, []);

  const reload = useCallback(() => {
    if (admin === null) return;
    void fetchNotices(admin)
      .then((data) => {
        setNotices(data);
      })
      .catch((e) => {
        setError(e instanceof ApiError ? e : new ApiError('UNKNOWN', '공지사항을 불러오지 못했어요.', 0));
      });
  }, [admin, fetchNotices]);

  useFocusEffect(
    useCallback(() => {
      if (admin === null) return;
      let active = true;

      void fetchNotices(admin)
        .then((data) => {
          if (active) setNotices(data);
        })
        .catch((e) => {
          if (active) {
            setError(e instanceof ApiError ? e : new ApiError('UNKNOWN', '공지사항을 불러오지 못했어요.', 0));
          }
        });

      return () => {
        active = false;
      };
    }, [admin, fetchNotices]),
  );

  return { notices, error, reload };
}

/**
 * 공지사항 1건. 관리자면 비공개 공지도 연다. notice 는 불러오는 중이면 null.
 * 상세 화면은 error.status 가 400 이면 '찾을 수 없어요' 를 보여 준다.
 */
export function useNotice(id: string, admin: boolean | null) {
  const [notice, setNotice] = useState<NoticeDto | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const fetchNotice = useCallback(async (noticeId: string, isAdmin: boolean) => {
    setError(null);
    return isAdmin ? getAdminNotice(noticeId) : getNotice(noticeId);
  }, []);

  const reload = useCallback(() => {
    if (admin === null) return;
    void fetchNotice(id, admin)
      .then((data) => {
        setNotice(data);
      })
      .catch((e) => {
        setNotice(null);
        setError(e instanceof ApiError ? e : new ApiError('UNKNOWN', '공지사항을 불러오지 못했어요.', 0));
      });
  }, [id, admin, fetchNotice]);

  useFocusEffect(
    useCallback(() => {
      if (admin === null) return;
      let active = true;

      void fetchNotice(id, admin)
        .then((data) => {
          if (active) setNotice(data);
        })
        .catch((e) => {
          if (active) {
            setNotice(null);
            setError(e instanceof ApiError ? e : new ApiError('UNKNOWN', '공지사항을 불러오지 못했어요.', 0));
          }
        });

      return () => {
        active = false;
      };
    }, [id, admin, fetchNotice]),
  );

  return { notice, error, reload };
}