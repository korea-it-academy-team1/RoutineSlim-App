import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import EyeIcon from '@/assets/icons/eye.svg';
import LockIcon from '@/assets/icons/lock.svg';
import UserIcon from '@/assets/icons/user.svg';
import { BackHeader } from '@/components/common/BackHeader';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { colors, spacing, typography } from '@/theme';

import { CODE_LENGTH, formatRemaining } from '../utils/accountRecovery';

/** request: 아이디·이메일 → verify: 인증번호 → reset: 새 비밀번호 */
export type ResetPasswordStep = 'request' | 'verify' | 'reset';

const STEPS: Record<ResetPasswordStep, { index: number; title: string }> = {
  request: { index: 1, title: '가입한 아이디와 이메일을 입력하세요' },
  verify: { index: 2, title: '이메일로 받은 인증번호를 입력하세요' },
  reset: { index: 3, title: '새 비밀번호를 입력하세요' },
};

type ResetPasswordScreenProps = {
  step: ResetPasswordStep;
  onBack: () => void;
  onRequestCode: (form: { memberName: string; email: string }) => void;
  onVerifyCode: (code: string) => void;
  onResendCode: () => void;
  onResetPassword: (form: { password: string; passwordConfirm: string }) => void;
  /** 인증번호를 보낸 이메일 (verify 단계 안내) */
  sentEmail?: string;
  /** 인증번호 유효 시간 중 남은 시간 (verify·reset 단계) */
  remainingMs?: number;
  /** 다시 보내기 남은 횟수 */
  resendLeft: number;
  /** 오류가 아닌 안내 (예: 인증번호를 다시 보냈어요) */
  noticeMessage?: string | null;
  errorMessage?: string | null;
  submitting?: boolean;
};

/** [계정 찾기] 비밀번호 재설정 — 한 화면에서 3단계 */
export function ResetPasswordScreen({
  step,
  onBack,
  onRequestCode,
  onVerifyCode,
  onResendCode,
  onResetPassword,
  sentEmail,
  remainingMs,
  resendLeft,
  noticeMessage,
  errorMessage,
  submitting = false,
}: ResetPasswordScreenProps) {
  const [memberName, setMemberName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { index, title } = STEPS[step];
  const remaining = remainingMs !== undefined ? formatRemaining(remainingMs) : null;

  const submit = () => {
    if (step === 'request') onRequestCode({ memberName, email });
    else if (step === 'verify') onVerifyCode(code);
    else onResetPassword({ password, passwordConfirm });
  };

  const buttonTitle = submitting
    ? '확인 중...'
    : step === 'request'
      ? '인증번호 받기'
      : step === 'verify'
        ? '확인'
        : '비밀번호 바꾸기';

  return (
    <SafeAreaView style={styles.safeArea}>
      <BackHeader title="비밀번호 재설정" onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.heading}>
            <Text style={styles.stepText} accessibilityLabel={`3단계 중 ${index}단계`}>
              {`${index} / 3`}
            </Text>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            {step === 'verify' && sentEmail ? (
              <Text style={styles.description}>{`${sentEmail}로 ${CODE_LENGTH}자리 숫자를 보냈어요`}</Text>
            ) : null}
            {step === 'reset' && remaining ? (
              <Text style={styles.description}>{`남은 시간 ${remaining} 안에 바꿔 주세요`}</Text>
            ) : null}
          </View>

          {step === 'request' ? (
            <View style={styles.form}>
              <TextField
                label="아이디"
                placeholder="아이디 입력"
                value={memberName}
                onChangeText={setMemberName}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                maxLength={50}
                leftIcon={<UserIcon width={15.7} height={17.2} />}
              />
              <TextField
                label="이메일"
                placeholder="example@email.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                keyboardType="email-address"
                maxLength={255}
              />
            </View>
          ) : null}

          {step === 'verify' ? (
            <View style={styles.form}>
              <TextField
                label="인증번호"
                placeholder={`숫자 ${CODE_LENGTH}자리`}
                value={code}
                onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, CODE_LENGTH))}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                maxLength={CODE_LENGTH}
                rightAccessory={
                  remaining ? (
                    <Text style={styles.timer} accessibilityLabel={`남은 시간 ${remaining}`}>
                      {remaining}
                    </Text>
                  ) : null
                }
              />
              <View style={styles.resendRow}>
                <Text style={styles.resendPrompt}>인증번호를 받지 못했나요?</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: resendLeft <= 0 || submitting }}
                  disabled={resendLeft <= 0 || submitting}
                  onPress={onResendCode}
                  style={styles.textButton}
                >
                  <Text style={[styles.resendText, resendLeft <= 0 && styles.resendDisabled]}>
                    {resendLeft > 0 ? `다시 보내기 (${resendLeft}회 남음)` : '다시 보내기 횟수를 모두 썼어요'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {step === 'reset' ? (
            <View style={styles.form}>
              <TextField
                label="새 비밀번호"
                placeholder="비밀번호 입력"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                leftIcon={<LockIcon width={14.7} height={18.2} />}
                rightAccessory={
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                    onPress={() => setShowPassword((v) => !v)}
                    style={styles.eyeButton}
                  >
                    <EyeIcon width={19.7} height={9.95} />
                  </Pressable>
                }
                helper="8자 이상 입력해 주세요"
              />
              <TextField
                label="새 비밀번호 확인"
                placeholder="비밀번호 다시 입력"
                value={passwordConfirm}
                onChangeText={setPasswordConfirm}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                leftIcon={<LockIcon width={14.7} height={18.2} />}
              />
            </View>
          ) : null}

          {noticeMessage ? (
            <Text style={styles.notice} accessibilityLiveRegion="polite">
              {noticeMessage}
            </Text>
          ) : null}
          {errorMessage ? (
            <Text style={styles.error} accessibilityRole="alert">
              {errorMessage}
            </Text>
          ) : null}
        </ScrollView>

        <View style={styles.bottomBar}>
          <Button title={buttonTitle} disabled={submitting} onPress={submit} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    gap: spacing.xl,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  heading: {
    gap: spacing.xs,
  },
  stepText: {
    ...typography.caption12Medium,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  title: {
    ...typography.headline,
    color: colors.textTitle,
  },
  description: {
    ...typography.body14Regular,
    color: colors.textSecondary,
  },
  form: {
    gap: spacing.lg,
  },
  timer: {
    ...typography.label14,
    color: colors.danger,
    fontVariant: ['tabular-nums'],
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.xs,
  },
  resendPrompt: {
    ...typography.caption12,
    color: colors.textSecondary,
  },
  textButton: {
    minHeight: 44,
    justifyContent: 'center',
  },
  resendText: {
    ...typography.body13Medium,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
  resendDisabled: {
    color: colors.textMuted,
    textDecorationLine: 'none',
  },
  // 비밀번호 보기 아이콘 터치 영역 44 (입력칸 오른쪽 여백만큼 바깥으로)
  eyeButton: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    ...typography.caption,
    color: colors.positive,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
  },
  bottomBar: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.background,
  },
});
