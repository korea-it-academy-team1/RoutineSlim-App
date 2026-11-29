import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { ApiError } from '@/api/client';

import { getSavingsReport, type SavingsReportDto } from '../api/reportApi';

type Loaded = { month: string; report: SavingsReportDto | null; error: ApiError | null };

/**
 * 해지 절약 리포트. month('YYYY-MM')를 빼면 이번 달.
 * 화면에 들어올 때마다(구독을 해지하고 돌아올 때 포함) 다시 불러온다.
 * 달을 바꾸면 그 달 결과가 올 때까지 report 는 null (이전 달 숫자가 잠깐 보이지 않도록).
 */
export function useSavingsReport(month?: string) {
  const key = month ?? '';
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const load = useCallback(async () => {
    try {
      const report = await getSavingsReport(month);
      setLoaded({ month: key, report, error: null });
    } catch (e) {
      const error = e instanceof ApiError ? e : new ApiError('UNKNOWN', '리포트를 불러오지 못했어요.', 0);
      setLoaded({ month: key, report: null, error });
    }
  }, [month, key]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const current = loaded?.month === key ? loaded : null;
  return { report: current?.report ?? null, error: current?.error ?? null, reload: load };
}
