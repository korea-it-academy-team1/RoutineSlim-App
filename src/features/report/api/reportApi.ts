/**
 * 해지 절약 리포트 API
 * 서버: RoutineSlim-Server SavingsReportController (테이블 없음, subscription 집계)
 * - 해지한 구독 중 삭제한 것과 무료 체험 중 해지한 것은 절약에서 빠진다.
 * - 아낀 돈 = 월 환산 금액 × 해지 후 지난 개월 수 (해지한 달 포함).
 * - month 형식이 틀리거나 미래 달이면 400.
 */
import { authorizedRequest } from '@/features/auth/authorizedRequest';

/** 서버 SavingsReportDTO.CanceledSubscription */
export type CanceledSubscriptionDto = {
  subscriptionId: string;
  name: string;
  categoryId: number;
  /** 월 환산 금액 */
  monthlyAmount: number;
  /** 'YYYY-MM-DDTHH:mm:ss(.SSS)' (시간대 없음, 한국 시간) */
  canceledAt: string;
  /** 조회한 달까지 이 구독으로 아낀 돈 */
  savedSoFar: number;
};

/** 서버 SavingsReportDTO. 금액은 모두 월 환산(원) */
export type SavingsReportDto = {
  /** 'YYYY-MM' */
  month: string;
  /** 처음 해지한 달 'YYYY-MM'. 해지한 구독이 없으면 null */
  firstMonth: string | null;
  /** 이 달에 해지한 구독의 월 환산 합 (마이 카드의 'N원 감량') */
  monthSavedAmount: number;
  monthCanceledCount: number;
  /** 이 달까지 아낀 돈 */
  totalSavedAmount: number;
  /** 이 달까지 해지한 구독을 1년 동안 안 내면 아끼는 돈 */
  yearlyProjectedAmount: number;
  /** 이 달 해지 전 / 후 월 고정비 */
  beforeMonthlyTotal: number;
  afterMonthlyTotal: number;
  /** 이 달에 해지한 구독 (최근 해지 순) */
  canceledSubscriptions: CanceledSubscriptionDto[];
};

/** month 를 빼면 이번 달 */
export function getSavingsReport(month?: string) {
  const query = month ? `?month=${month}` : '';
  return authorizedRequest<SavingsReportDto>(`/api/v1/reports/savings${query}`);
}
