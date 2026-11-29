import { router } from 'expo-router';
import { useState } from 'react';

import { useSavingsReport } from '@/features/report/hooks/useSavingsReport';
import { SavingsReportScreen } from '@/features/report/screens/SavingsReportScreen';
import { shiftMonth, type YearMonth } from '@/utils/date';

const toMonthKey = ({ year, month }: YearMonth) => `${year}-${String(month).padStart(2, '0')}`;

/** 마이 > 해지 절약 리포트. 이번 달을 먼저 보여 주고 다른 달로 넘길 수 있다 */
export default function SavingsReportRoute() {
  const now = new Date();
  const thisMonth: YearMonth = { year: now.getFullYear(), month: now.getMonth() + 1 };
  const [selected, setSelected] = useState<YearMonth>(thisMonth);
  const month = toMonthKey(selected);
  const { report, error, reload } = useSavingsReport(month);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/my'));

  return (
    <SavingsReportScreen
      month={month}
      thisMonth={toMonthKey(thisMonth)}
      report={report}
      loadError={error?.message}
      onRetry={() => void reload()}
      onChangeMonth={(delta) => setSelected((prev) => shiftMonth(prev, delta))}
      onBack={goBack}
      onGoUsage={() => router.push('/usage')}
    />
  );
}
