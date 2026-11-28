import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { createNotice, updateNotice, type NoticeRequestDto } from '@/features/support/api/supportApi';
import { useNotice } from '@/features/support/hooks/useNotices';
import { NoticeFormScreen } from '@/features/support/screens/NoticeFormScreen';
import { colors, typography } from '@/theme';

/**
 * 관리자 공지사항 작성 /my/notices/write, 수정 /my/notices/write?id=1
 * 관리자가 아니면 서버가 403 을 주고, 그 문구를 저장 버튼 위에 보여 준다.
 */
export default function NoticeWriteRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = Boolean(id);
  // 수정일 때만 기존 공지를 불러온다 (작성이면 admin 자리에 null 을 넘겨 요청하지 않는다)
  const { notice, error } = useNotice(id ?? '', editing ? true : null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/my/notices'));

  const submit = async (body: NoticeRequestDto) => {
    setSubmitting(true);
    setSubmitError(undefined);
    try {
      if (id) await updateNotice(id, body);
      else await createNotice(body);
      goBack(); // 목록·상세는 다시 보일 때 새로 불러온다
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : '저장하지 못했어요.');
    } finally {
      setSubmitting(false);
    }
  };

  // 수정: 기존 값을 다 불러온 뒤에 폼을 그린다 (폼은 initial 을 첫 값으로만 쓴다)
  if (editing && !notice) {
    return (
      <View style={styles.center}>
        {error ? (
          <>
            <Text style={styles.message}>{error.message}</Text>
            <Text style={styles.link} onPress={goBack}>
              돌아가기
            </Text>
          </>
        ) : (
          <ActivityIndicator color={colors.primary} />
        )}
      </View>
    );
  }

  return (
    <NoticeFormScreen
      initial={
        notice
          ? { category: notice.category, title: notice.title, content: notice.content, published: notice.published }
          : undefined
      }
      submitting={submitting}
      submitError={submitError}
      onBack={goBack}
      onSubmit={(body) => void submit(body)}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.backgroundMuted,
  },
  message: {
    ...typography.caption,
    color: colors.textSubtle,
  },
  link: {
    ...typography.captionSmBold,
    color: colors.primary,
  },
});
