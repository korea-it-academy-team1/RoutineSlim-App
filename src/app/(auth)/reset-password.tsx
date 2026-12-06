import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { ApiError } from '@/api/client';
import { resetPassword, sendPasswordCode, verifyPasswordCode } from '@/features/auth/api/authApi';
import { ResetPasswordScreen, type ResetPasswordStep } from '@/features/auth/screens/ResetPasswordScreen';
import {
  CODE_LENGTH,
  CODE_VALID_MS,
  isTimeoutMessage,
  MAX_RESEND,
  TIMEOUT_MESSAGE,
} from '@/features/auth/utils/accountRecovery';
import { isEmail, validatePassword } from '@/features/auth/utils/signupForm';

/**
 * [계정 찾기] 비밀번호 재설정
 *   1) 아이디·이메일 → 인증번호 발송 (유효 1시간, 다시 보내기 3회)
 *   2) 인증번호 6자리 확인 → 임시 토큰
 *   3) 임시 토큰 + 새 비밀번호 → 로그인 화면으로
 * 유효 시간이 지나거나 서버가 시간 초과라고 하면 1단계로 돌아간다
 */
export default function ResetPasswordRoute() {
  const [step, setStep] = useState<ResetPasswordStep>('request');
  const [account, setAccount] = useState<{ memberName: string; email: string } | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [resendCount, setResendCount] = useState(0);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /** 처음 단계로 (입력한 아이디·이메일은 화면에 남는다) */
  const restart = (message: string) => {
    setStep('request');
    setResetToken(null);
    setExpiresAt(null);
    setResendCount(0);
    setNoticeMessage(null);
    setErrorMessage(message);
  };

  // 인증번호 유효 시간 카운트다운. 다 되면 처음 단계로
  useEffect(() => {
    if (expiresAt === null) return;
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= expiresAt) restart(TIMEOUT_MESSAGE);
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  /** 서버 오류 → 문구. 시간 초과면 처음 단계로 */
  const handleError = (error: unknown, fallback: string) => {
    const message = error instanceof ApiError ? error.message : fallback;
    if (isTimeoutMessage(message)) restart(message);
    else setErrorMessage(message);
  };

  const run = async (task: () => Promise<void>, fallback: string) => {
    setSubmitting(true);
    setErrorMessage(null);
    setNoticeMessage(null);
    try {
      await task();
    } catch (error) {
      handleError(error, fallback);
    } finally {
      setSubmitting(false);
    }
  };

  const startTimer = () => {
    const current = Date.now();
    setNow(current);
    setExpiresAt(current + CODE_VALID_MS);
  };

  const handleRequestCode = (form: { memberName: string; email: string }) => {
    const memberName = form.memberName.trim();
    const email = form.email.trim();
    if (!memberName || !email) {
      setErrorMessage('아이디와 이메일을 입력해 주세요.');
      return;
    }
    if (!isEmail(email)) {
      setErrorMessage('이메일 형식을 확인해 주세요.');
      return;
    }
    void run(async () => {
      await sendPasswordCode({ memberName, email });
      setAccount({ memberName, email });
      setResendCount(0);
      startTimer();
      setStep('verify');
    }, '인증번호를 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
  };

  const handleResendCode = () => {
    if (!account || resendCount >= MAX_RESEND) return;
    void run(async () => {
      await sendPasswordCode(account);
      setResendCount((count) => count + 1);
      startTimer();
      setNoticeMessage('인증번호를 다시 보냈어요');
    }, '인증번호를 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
  };

  const handleVerifyCode = (code: string) => {
    if (!account) return;
    if (code.length !== CODE_LENGTH) {
      setErrorMessage(`인증번호 ${CODE_LENGTH}자리를 입력해 주세요.`);
      return;
    }
    void run(async () => {
      const token = await verifyPasswordCode({ ...account, code });
      setResetToken(token);
      setStep('reset');
    }, '인증번호를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
  };

  const handleResetPassword = (form: { password: string; passwordConfirm: string }) => {
    if (!resetToken) return;
    const invalid = validatePassword(form.password, form.passwordConfirm);
    if (invalid) {
      setErrorMessage(invalid);
      return;
    }
    void run(async () => {
      await resetPassword({ resetToken, newPassword: form.password });
      setExpiresAt(null);
      router.replace({ pathname: '/login', params: { notice: 'password-reset' } });
    }, '비밀번호를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.');
  };

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/login'));

  return (
    <ResetPasswordScreen
      step={step}
      onBack={goBack}
      onRequestCode={handleRequestCode}
      onVerifyCode={handleVerifyCode}
      onResendCode={handleResendCode}
      onResetPassword={handleResetPassword}
      sentEmail={account?.email}
      remainingMs={expiresAt !== null ? expiresAt - now : undefined}
      resendLeft={MAX_RESEND - resendCount}
      noticeMessage={noticeMessage}
      errorMessage={errorMessage}
      submitting={submitting}
    />
  );
}
