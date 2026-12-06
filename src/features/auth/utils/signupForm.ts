import type { SignupRequest } from '../api/authApi';

/** 회원가입 화면 입력값 */
export type SignupForm = {
  memberName: string;
  password: string;
  passwordConfirm: string;
  name: string;
  email: string;
  phone: string;
};

/** DB 컬럼 크기 (서버 V1__init.sql member) */
const MAX_MEMBER_NAME = 50;
const MAX_NAME = 50;
const MAX_EMAIL = 255;
const MAX_PHONE = 30;
/** BCrypt 는 72바이트까지만 쓴다 (그 뒤는 잘려서 비밀번호가 달라도 같다고 판단됨) */
const MAX_PASSWORD_BYTES = 72;
const MIN_PASSWORD_LENGTH = 8;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9-]+$/;
/** 하이픈을 뺀 전화번호 자릿수 (서버 AuthServiceImpl 과 같음) */
const PHONE_DIGITS_MIN = 10;
const PHONE_DIGITS_MAX = 11;

/** UTF-8 바이트 수 (TextEncoder 없이) */
function utf8Length(text: string) {
  let bytes = 0;
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

/**
 * 비밀번호 조건 (회원가입·비밀번호 재설정 공통). 문제가 있으면 문구, 없으면 null
 */
export function validatePassword(password: string, passwordConfirm: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상으로 입력해 주세요.`;
  if (utf8Length(password) > MAX_PASSWORD_BYTES) return '비밀번호가 너무 길어요. (영문 기준 72자 이하)';
  if (password !== passwordConfirm) return '비밀번호가 일치하지 않아요.';
  return null;
}

/** 이메일 형식 (회원가입·계정 찾기 공통) */
export function isEmail(email: string) {
  return email.length <= MAX_EMAIL && EMAIL_PATTERN.test(email);
}

/**
 * 입력값 확인. 문제가 있으면 화면에 보여 줄 문구, 없으면 null.
 * 서버는 아이디 중복만 검사하므로 필수값·형식·길이는 여기서 막는다.
 */
export function validateSignup(form: SignupForm): string | null {
  const memberName = form.memberName.trim();
  const name = form.name.trim();
  const email = form.email.trim();
  const phone = form.phone.trim();

  if (!memberName || !form.password || !name) return '아이디, 비밀번호, 이름을 입력해 주세요.';
  if (memberName.length > MAX_MEMBER_NAME) return `아이디는 ${MAX_MEMBER_NAME}자 이하로 입력해 주세요.`;
  if (/\s/.test(memberName)) return '아이디에는 공백을 넣을 수 없어요.';
  const invalidPassword = validatePassword(form.password, form.passwordConfirm);
  if (invalidPassword) return invalidPassword;
  if (name.length > MAX_NAME) return `이름은 ${MAX_NAME}자 이하로 입력해 주세요.`;
  // [회원가입 필수값 - 권기쁨] 아이디·비밀번호 찾기에 쓰므로 이메일·전화번호 필수
  if (!email || !phone) return '이메일과 전화번호를 입력해 주세요.';
  if (!isEmail(email)) return '이메일 형식을 확인해 주세요.';
  const phoneDigits = phone.replace(/-/g, '').length;
  if (
    phone.length > MAX_PHONE ||
    !PHONE_PATTERN.test(phone) ||
    phoneDigits < PHONE_DIGITS_MIN ||
    phoneDigits > PHONE_DIGITS_MAX
  )
    return '전화번호는 숫자와 - 로 10~11자리를 입력해 주세요.';
  return null;
}

/** 화면 입력값 → 서버 요청. validateSignup 을 통과한 값만 넘어온다 */
export function toSignupRequest(form: SignupForm): SignupRequest {
  return {
    memberName: form.memberName.trim(),
    memberPassword: form.password,
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
  };
}
