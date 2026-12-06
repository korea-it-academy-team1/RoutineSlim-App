import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import EyeIcon from '@/assets/icons/eye.svg';
import LockIcon from '@/assets/icons/lock.svg';
import UserIcon from '@/assets/icons/user.svg';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { TextField } from '@/components/ui/TextField';
import { colors, spacing, typography } from '@/theme';

import { BiometricLoginCard } from '../components/BiometricLoginCard';
import { LoginHero } from '../components/LoginHero';
import { SocialLoginButtons, type SocialProvider } from '../components/SocialLoginButtons';



type LoginScreenProps = {
  onLogin?: (credentials: { id: string; password: string; keepLoggedIn: boolean }) => void;
  onSocialLogin?: (provider: SocialProvider) => void;
  onBiometricLogin?: () => void;
  onResetPassword?: () => void;
  /** [계정 찾기] 아이디 찾기 */
  onFindId?: () => void;
  onSignUp?: () => void;
  /** 오류가 아닌 안내 (예: 비밀번호 재설정 완료) */
  noticeMessage?: string | null;

  errorMessage?: string | null;
  submitting?: boolean;
};

export function LoginScreen({
  onLogin,
  onSocialLogin,
  onBiometricLogin,
  onResetPassword,
  onFindId,
  onSignUp,
  noticeMessage,
  errorMessage,
  submitting = false
}: LoginScreenProps) {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <LoginHero />

        <View style={styles.form}>
          <TextField
            label="아이디"
            placeholder="이메일 또는 아이디"
            value={id}
            onChangeText={setId}
            autoCapitalize="none"
            autoComplete="username"
            keyboardType="email-address"
            leftIcon={<UserIcon width={15.7} height={17.2} />}
          />
          <TextField
            label="비밀번호"
            placeholder="비밀번호 입력"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoComplete="password"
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
          />
        </View>

        <View style={styles.optionsRow}>
          <Checkbox label="로그인 상태 유지" checked={keepLoggedIn} onChange={setKeepLoggedIn} />
          <View style={styles.findLinks}>
            <Pressable accessibilityRole="link" onPress={onFindId} style={styles.textButton}>
              <Text style={styles.resetPassword}>아이디 찾기</Text>
            </Pressable>
            <View style={styles.findDivider} />
            <Pressable accessibilityRole="link" onPress={onResetPassword} style={styles.textButton}>
              <Text style={styles.resetPassword}>비밀번호 재설정</Text>
            </Pressable>
          </View>
        </View>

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

        <Button
          title={submitting ? '로그인 중...' : '로그인'}
          style={styles.loginButton}
          disabled={submitting}
          onPress={() => onLogin?.({ id: id.trim(), password, keepLoggedIn })}
        />

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>또는 간편 로그인</Text>
          <View style={styles.dividerLine} />
        </View>

        <SocialLoginButtons onPress={(provider) => onSocialLogin?.(provider)} />

        <View style={styles.biometric}>
          <BiometricLoginCard onPress={() => onBiometricLogin?.()} />
        </View>

        <View style={styles.signUpRow}>
          <Text style={styles.signUpPrompt}>아직 회원이 아니신가요?</Text>
          <Pressable accessibilityRole="link" onPress={onSignUp} style={styles.textButton}>
            <Text style={styles.signUpLink}>회원가입</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  form: {
    marginTop: spacing.xxl,
    gap: spacing.lg,
  },
  // 비밀번호 보기 아이콘 터치 영역 44 (입력칸 오른쪽 여백만큼 바깥으로)
  eyeButton: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsRow: {
    minHeight: 44,
    marginTop: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textButton: {
    minHeight: 44,
    justifyContent: 'center',
  },
  findLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  findDivider: {
    width: 1,
    height: 12,
    backgroundColor: colors.divider,
  },
  notice: {
    ...typography.caption,
    color: colors.positive,
    marginTop: spacing.sm,
  },
  resetPassword: {
    ...typography.body13Medium,
    color: colors.textSecondary,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
    marginTop: spacing.sm,
  },
  loginButton: {
    marginTop: spacing.sm,
  },
  divider: {
    marginTop: spacing.xl,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.divider,
  },
  dividerText: {
    ...typography.caption12Medium,
    color: colors.textSecondary,
  },
  biometric: {
    marginTop: spacing.md,
  },
  signUpRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  signUpPrompt: {
    ...typography.body14Regular,
    color: colors.textSecondary,
  },
  signUpLink: {
    ...typography.label14,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
});
