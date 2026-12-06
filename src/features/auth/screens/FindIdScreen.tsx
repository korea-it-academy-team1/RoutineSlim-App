import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/common/BackHeader';
import { WalletCard } from '@/components/common/WalletCard';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { colors, spacing, typography } from '@/theme';

type FindIdScreenProps = {
  onBack: () => void;
  /** 찾기 버튼. 입력값 확인·서버 요청은 route 가 한다 */
  onSubmit: (form: { name: string; email: string }) => void;
  /** 찾은 아이디 (일부 가림). 있으면 입력 대신 결과를 보여 준다 */
  foundId?: string | null;
  onLogin: () => void;
  onResetPassword: () => void;
  errorMessage?: string | null;
  submitting?: boolean;
};

/** [계정 찾기] 아이디 찾기 — 이름 + 이메일 */
export function FindIdScreen({
  onBack,
  onSubmit,
  foundId,
  onLogin,
  onResetPassword,
  errorMessage,
  submitting = false,
}: FindIdScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <BackHeader title="아이디 찾기" onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {foundId ? (
            <WalletCard style={styles.result}>
              <Text style={styles.resultLabel}>찾은 아이디</Text>
              <Text accessibilityRole="header" selectable style={styles.resultId}>
                {foundId}
              </Text>
              <Text style={styles.resultHint}>개인정보 보호를 위해 아이디 일부를 가렸어요</Text>
            </WalletCard>
          ) : (
            <>
              <Text style={styles.intro}>가입할 때 입력한 이름과 이메일을 입력하세요</Text>
              <View style={styles.form}>
                <TextField
                  label="이름"
                  placeholder="이름 입력"
                  value={name}
                  onChangeText={setName}
                  autoComplete="name"
                  maxLength={50}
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
            </>
          )}

          {errorMessage ? (
            <Text style={styles.error} accessibilityRole="alert">
              {errorMessage}
            </Text>
          ) : null}
        </ScrollView>

        <View style={styles.bottomBar}>
          {foundId ? (
            <>
              <Button title="로그인하기" onPress={onLogin} />
              <Button title="비밀번호 재설정" variant="secondary" onPress={onResetPassword} />
            </>
          ) : (
            <Button
              title={submitting ? '찾는 중...' : '아이디 찾기'}
              disabled={submitting}
              onPress={() => onSubmit({ name, email })}
            />
          )}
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
  intro: {
    ...typography.body14Regular,
    color: colors.textSecondary,
  },
  form: {
    gap: spacing.lg,
  },
  result: {
    gap: spacing.xs,
  },
  resultLabel: {
    ...typography.body13Medium,
    color: colors.onWallet,
  },
  resultId: {
    ...typography.headline,
    fontSize: 26,
    lineHeight: 34,
    color: colors.white,
  },
  resultHint: {
    ...typography.caption12,
    color: colors.onWallet,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
  },
  bottomBar: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.background,
  },
});
