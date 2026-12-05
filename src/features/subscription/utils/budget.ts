/*
 * [월 예산 연계 - 권기쁨] 이번 달 구독료를 월 예산과 비교한다
 * - 홈 요약 카드의 진행 막대, 구독 추가 화면의 '예산을 넘어요' 안내에 쓴다
 * - 금액은 모두 월 환산 (홈 총액과 같은 기준: ACTIVE 구독의 monthlyPrice 합)
 */
import type { BillingCycle } from './billingForm';

/** ok: 80% 미만, warn: 80% 이상, over: 예산 초과 */
export type BudgetLevel = 'ok' | 'warn' | 'over';

export type BudgetStatus = {
  budget: number;
  spent: number;
  /** 0~1 이상 (예산을 넘으면 1 보다 크다) */
  ratio: number;
  /** 남은 금액. 넘었으면 0 */
  remaining: number;
  /** 넘은 금액. 안 넘었으면 0 */
  over: number;
  level: BudgetLevel;
};

/** 이 비율부터 '예산이 얼마 안 남았어요' 로 안내한다 */
export const BUDGET_WARN_RATIO = 0.8;

/** 예산이 없거나 0 이면 null (예산 설정 안내를 보여 준다) */
export function getBudgetStatus(spent: number, budget: number | null | undefined): BudgetStatus | null {
  if (!budget || budget <= 0) return null;
  const ratio = spent / budget;
  return {
    budget,
    spent,
    ratio,
    remaining: Math.max(budget - spent, 0),
    over: Math.max(spent - budget, 0),
    level: spent > budget ? 'over' : ratio >= BUDGET_WARN_RATIO ? 'warn' : 'ok',
  };
}

/** 입력한 결제 금액을 월 환산 (서버 monthlyAmount 와 같은 방식: 매년 ÷12, 매주 ×52÷12) */
export function toMonthlyAmount(price: number, cycle: BillingCycle): number {
  if (cycle === 'yearly') return Math.round(price / 12);
  if (cycle === 'weekly') return Math.round((price * 52) / 12);
  return price;
}
