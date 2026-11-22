import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/common/BackHeader';
import { OptionSheet } from '@/components/common/OptionSheet';
import { Button } from '@/components/ui/Button';
import { FormField, FormInput, FormSelect, formStyles } from '@/components/ui/FormField';
import { Toggle } from '@/components/ui/Toggle';
import { colors, spacing, typography } from '@/theme';

import type { NoticeRequestDto } from '../api/supportApi';

/** 서버 제한과 같다 (SupportContentServiceImpl) */
const TITLE_MAX_LENGTH = 200;
const CONTENT_MAX_LENGTH = 10_000;

/** 분류 선택지. 웹 관리자 화면 기본값('이용 안내')과 맞춘다 */
const CATEGORY_OPTIONS = ['이용 안내', '업데이트', '점검', '이벤트', '정책'].map((label) => ({
  value: label,
  label,
}));

type NoticeFormScreenProps = {
  /** 수정이면 기존 값, 작성이면 undefined */
  initial?: NoticeRequestDto;
  submitting?: boolean;
  /** 저장 실패 문구 (서버 detail) */
  submitError?: string;
  onBack: () => void;
  onSubmit: (body: NoticeRequestDto) => void;
};

/** 관리자 공지사항 작성·수정. route 가 수정할 공지를 다 불러온 뒤에 그린다 (initial 은 첫 값으로만 쓴다) */
export function NoticeFormScreen({ initial, submitting = false, submitError, onBack, onSubmit }: NoticeFormScreenProps) {
  const editing = initial !== undefined;
  const [category, setCategory] = useState(initial?.category ?? CATEGORY_OPTIONS[0].value);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [content, setContent] = useState(initial?.content ?? '');
  const [published, setPublished] = useState(initial?.published ?? true);
  const [categoryOpen, setCategoryOpen] = useState(false);

  const canSubmit = title.trim().length > 0 && content.trim().length > 0 && !submitting;
  // 예전에 웹에서 다른 분류로 쓴 공지도 고를 수 있게 선택지에 넣는다
  const categoryOptions = CATEGORY_OPTIONS.some((o) => o.value === category)
    ? CATEGORY_OPTIONS
    : [{ value: category, label: category }, ...CATEGORY_OPTIONS];

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader title={editing ? '공지사항 수정' : '공지사항 작성'} onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <FormField label="분류">
            <FormSelect value={category} placeholder="분류 선택" onPress={() => setCategoryOpen(true)} />
          </FormField>

          <FormField label="제목">
            <FormInput
              value={title}
              onChangeText={setTitle}
              placeholder="공지 제목을 입력해 주세요"
              maxLength={TITLE_MAX_LENGTH}
            />
          </FormField>

          <FormField label="내용">
            <View style={[formStyles.box, styles.contentBox]}>
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="공지 내용을 입력해 주세요"
                placeholderTextColor={colors.textPlaceholder}
                multiline
                maxLength={CONTENT_MAX_LENGTH}
                textAlignVertical="top"
                style={styles.contentInput}
              />
              <Text style={styles.counter}>
                {`${content.length.toLocaleString('ko-KR')} / ${CONTENT_MAX_LENGTH.toLocaleString('ko-KR')}`}
              </Text>
            </View>
          </FormField>

          <View style={styles.publishRow}>
            <View style={styles.publishTexts}>
              <Text style={styles.publishTitle}>공개</Text>
              <Text style={styles.publishHint}>끄면 관리자에게만 보여요</Text>
            </View>
            <Toggle value={published} onChange={setPublished} accessibilityLabel="공개" />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          {submitError ? <Text style={styles.submitError}>{submitError}</Text> : null}
          <Button
            size="md"
            title={submitting ? '저장 중…' : editing ? '수정하기' : '등록하기'}
            disabled={!canSubmit}
            onPress={() => onSubmit({ category, title: title.trim(), content: content.trim(), published })}
          />
        </View>
      </KeyboardAvoidingView>

      <OptionSheet
        visible={categoryOpen}
        title="분류"
        options={categoryOptions}
        selected={category}
        onSelect={(value) => {
          setCategory(value);
          setCategoryOpen(false);
        }}
        onClose={() => setCategoryOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  flex: {
    flex: 1,
  },
  content: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  contentBox: {
    height: 260,
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: spacing.sm,
    padding: 13,
  },
  contentInput: {
    ...typography.bodyRegular,
    flex: 1,
    padding: 0,
    color: colors.textTitle,
  },
  counter: {
    ...typography.micro,
    alignSelf: 'flex-end',
    color: colors.textSubtle,
  },
  publishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  publishTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  publishTitle: {
    ...typography.captionSmBold,
    color: colors.textTitle,
  },
  publishHint: {
    ...typography.caption12,
    color: colors.textSubtle,
  },
  footer: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.white,
  },
  submitError: {
    ...typography.small,
    marginBottom: spacing.sm,
    textAlign: 'center',
    color: colors.danger,
  },
});
