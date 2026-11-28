import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/api/client';

import { getAdminNotice, getAdminNotices, getIsAdmin, getNotice, getNotices, type NoticeDto } from '../api/supportApi';

const toApiError = (e: unknown) =>
  e instanceof ApiError ? e : new ApiError('UNKNOWN', '공지사항을 불러오지 못했어요.', 0);

/**
 * 관리자 여부. 확인 전에는 null. 확인에 실패하면 일반 회원으로 본다(false).
 * 관리자면 공지사항 화면에 작성·수정·삭제와 비공개 공지가 보인다. 실제 권한 검사는 서버가 한다(403).
 */
export function useIsAdmin() {
  const [admin, setAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    getIsAdmin()
      .then((value) => {
        if (!cancelled) setAdmin(value);
      })
      .catch(() => {
        if (!cancelled) setAdmin(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return admin;
}

/**
 * 공지사항 목록. 관리자면 비공개 포함. 화면에 들어올 때마다(작성·수정 후 돌아올 때 포함) 다시 불러온다.
 * admin 이 null(확인 전)이면 기다린다. notices 는 처음 불러오기 전에는 null.
 */
export function useNotices(admin: boolean | null) {
  const [notices, setNotices] = useState<NoticeDto[] | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const load = useCallback(async () => {
    if (admin === null) return;
    setError(null);
    try {
      setNotices(await (admin ? getAdminNotices() : getNotices()));
    } catch (e) {
      setError(toApiError(e));
    }
  }, [admin]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return { notices, error, reload: load };
}

type Loaded = { id: string; notice: NoticeDto | null; error: ApiError | null };

/**
 * 공지사항 1건. 관리자면 비공개 공지도 연다. 화면에 들어올 때마다(수정 후 돌아올 때 포함) 다시 불러온다.
 * notice 는 불러오는 중이면 null.
 */
export function useNotice(id: string, admin: boolean | null) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const load = useCallback(async () => {
    if (admin === null) return;
    try {
      const notice = await (admin ? getAdminNotice(id) : getNotice(id));
      setLoaded({ id, notice, error: null });
    } catch (e) {
      setLoaded({ id, notice: null, error: toApiError(e) });
    }
  }, [id, admin]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const current = loaded?.id === id ? loaded : null;
  return { notice: current?.notice ?? null, error: current?.error ?? null, reload: load };
}
