/*
 * [계정 찾기] 아이디 찾기·비밀번호 재설정 규칙 (서버와 합의한 값)
 */

/** 인증번호 자릿수 (숫자) */
export const CODE_LENGTH = 6;
/** 인증번호를 보낸 뒤 유효 시간. 지나면 처음 단계로 돌아간다 */
export const CODE_VALID_MS = 60 * 60 * 1000;
/** 인증번호 다시 보내기 최대 횟수 */
export const MAX_RESEND = 3;

/** 서버 오류 문구와 같게 맞춘 안내 */
export const TIMEOUT_MESSAGE = '시간초과되어 초기화면으로 이동합니다';

/** 서버 오류 문구가 시간 초과인지 (이 경우 처음 단계로 돌아간다) */
export function isTimeoutMessage(message: string) {
  return message.includes('시간초과');
}

/**
 * 아이디 일부 가리기. 서버가 이미 가려서 주면(* 포함) 그대로 둔다
 * 예) routineslim → rou********, ab → a*
 */
export function maskMemberName(memberName: string) {
  if (memberName.includes('*')) return memberName;
  const visible = memberName.length <= 3 ? 1 : 3;
  return memberName.slice(0, visible) + '*'.repeat(memberName.length - visible);
}

/** 남은 시간 → '59:32' */
export function formatRemaining(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
