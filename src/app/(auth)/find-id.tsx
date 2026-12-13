import { router } from 'expo-router';
import { useState } from 'react';

import { ApiError } from '@/api/client';
import { findId } from '@/features/auth/api/authApi';
import { FindIdScreen } from '@/features/auth/screens/FindIdScreen';
import { maskMemberName } from '@/features/auth/utils/accountRecovery';
import { isEmail } from '@/features/auth/utils/signupForm';

/** [계정 찾기] 아이디 찾기 → 일부를 가린 아이디 표시 */
export default function FindIdRoute() {
  const [foundId, setFoundId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/login'));

  const handleSubmit = async (form: { name: string; email: string }) => {
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name || !email) {
      setErrorMessage('이름과 이메일을 입력해 주세요.');
      return;
    }
    if (!isEmail(email)) {
      setErrorMessage('이메일 형식을 확인해 주세요.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const memberName = await findId({ name, email });
      // [아이디 찾기 빈 결과 - 권기쁨] 서버(#36)는 맞는 회원이 없거나 소셜 로그인 회원이면 오류 대신 "" 를 준다
      if (!memberName?.trim()) {
        setFoundId(null);
        setErrorMessage('입력한 이름과 이메일로 가입된 아이디가 없어요. 소셜 로그인으로 가입했다면 소셜 로그인을 이용해 주세요.');
        return;
      }
      setFoundId(maskMemberName(memberName));
    } catch (error) {
      // 서버 문구 그대로 ('존재하지 않는 계정입니다' 등)
      setErrorMessage(error instanceof ApiError ? error.message : '아이디를 찾지 못했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FindIdScreen
      onBack={goBack}
      onSubmit={(form) => void handleSubmit(form)}
      foundId={foundId}
      onLogin={() => router.replace('/login')}
      onResetPassword={() => router.replace('/reset-password')}
      errorMessage={errorMessage}
      submitting={submitting}
    />
  );
}
