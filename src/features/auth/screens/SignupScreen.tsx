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

import { SignupHero } from '../components/SignupHero';
import type { SignupForm } from '../utils/signupForm';

type SignupScreenProps = {
  onBack: () => void;
  /** 가입 버튼. 입력값 확인·서버 요청은 route 가 한다 */
  onSubmit: (form: SignupForm) => void;
  errorMessage?: string | null;
  submitting?: boolean;
};

/**
 * 회원가입. Figma 시안이 없어 로그인 화면의 입력칸(TextField)·버튼 스타일을 그대로 쓴다.
 * 항목은 서버 SignupRequestDTO 와 웹(RoutineSlim-Web SignupForm) 과 같다.
 */
export function SignupScreen({ onBack, onSubmit, errorMessage, submitting = false }: SignupScreenProps) {
  const [form, setForm] = useState<SignupForm>({
    memberName: '',
    password: '',
    passwordConfirm: '',
    name: '',
    email: '',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  const update = (key: keyof SignupForm) => (text: string) => setForm((prev) => ({ ...prev, [key]: text }));

  const eyeToggle = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
      onPress={() => setShowPassword((v) => !v)}
      style={styles.eyeButton}
    >
      <EyeIcon width={19.7} height={9.95} />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <BackHeader title="회원가입" onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <SignupHero />

          <View style={styles.section}>
            <Text accessibilityRole="header" style={styles.sectionTitle}>
              계정
            </Text>
            <TextField
              label="아이디"
              placeholder="아이디 입력"
              value={form.memberName}
              onChangeText={update('memberName')}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              maxLength={50}
              leftIcon={<UserIcon width={15.7} height={17.2} />}
            />
            <TextField
              label="비밀번호"
              placeholder="비밀번호 입력"
              value={form.password}
              onChangeText={update('password')}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              leftIcon={<LockIcon width={14.7} height={18.2} />}
              rightAccessory={eyeToggle}
              helper="8자 이상 입력해 주세요"
            />
            <TextField
              label="비밀번호 확인"
              placeholder="비밀번호 다시 입력"
              value={form.passwordConfirm}
              onChangeText={update('passwordConfirm')}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              leftIcon={<LockIcon width={14.7} height={18.2} />}
            />
          </View>

          <View style={styles.section}>
            <View>
              <Text accessibilityRole="header" style={styles.sectionTitle}>
                내 정보
              </Text>
              <Text style={styles.sectionHint}>이메일과 전화번호는 아이디·비밀번호를 찾을 때 써요</Text>
            </View>
            <TextField
              label="이름"
              placeholder="이름 입력"
              value={form.name}
              onChangeText={update('name')}
              autoComplete="name"
              maxLength={50}
            />
            <TextField
              label="이메일"
              placeholder="example@email.com"
              value={form.email}
              onChangeText={update('email')}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              maxLength={255}
            />
            <TextField
              label="전화번호"
              placeholder="010-1234-5678"
              value={form.phone}
              onChangeText={update('phone')}
              autoComplete="tel"
              keyboardType="phone-pad"
              maxLength={30}
            />
          </View>

          <Text style={styles.requiredNote}>모든 항목을 입력해야 가입할 수 있어요</Text>

          {errorMessage ? (
            <Text style={styles.error} accessibilityRole="alert">
              {errorMessage}
            </Text>
          ) : null}

        </ScrollView>

        {/* 가입 버튼은 하단 고정 — 스크롤해도 늘 보인다 */}
        <View style={styles.bottomBar}>
          <Button
            title={submitting ? '가입 중...' : '가입하기'}
            disabled={submitting}
            onPress={() => onSubmit(form)}
          />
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
    gap: 28,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  section: {
    gap: spacing.lg,
  },
  sectionTitle: {
    ...typography.cardTitle,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textTitle,
  },
  sectionHint: {
    ...typography.caption12,
    marginTop: 2,
    color: colors.textSecondary,
  },
  // 비밀번호 보기 아이콘 터치 영역 44 (입력칸 오른쪽 여백만큼 바깥으로)
  eyeButton: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  requiredNote: {
    ...typography.caption12,
    marginTop: -12,
    color: colors.textSecondary,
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
