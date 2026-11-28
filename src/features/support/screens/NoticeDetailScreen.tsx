import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/common/BackHeader';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { colors, spacing, typography } from '@/theme';

import type { NoticeDto } from '../api/supportApi';
import { formatNoticeDate } from '../utils/noticeDate';

type NoticeDetailScreenProps = {
  /** 불러오는 중이면 null */
  notice: NoticeDto | null;
  loadError?: string;
  /** 없는(또는 비공개로 바뀐) 공지면 true → 목록으로 */
  notFound?: boolean;
  onRetry?: () => void;
  onBack: () => void;
  /** 관리자면 하단에 수정·삭제 버튼이 보인다 */
  admin?: boolean;
  /** 삭제 요청 중이면 true */
  busy?: boolean;
  /** 삭제 실패 문구 */
  actionError?: string;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function NoticeDetailScreen({
  notice,
  loadError,
  notFound = false,
  onRetry,
  onBack,
  admin = false,
  busy = false,
  actionError,
  onEdit,
  onDelete,
}: NoticeDetailScreenProps) {
  const renderBody = () => {
    if (loadError) {
      return notFound ? (
        <EmptyState title="공지사항을 찾을 수 없어요" actionLabel="목록으로" onPressAction={onBack} />
      ) : (
        <EmptyState
          title="공지사항을 불러오지 못했어요"
          description={loadError}
          actionLabel="다시 시도"
          onPressAction={onRetry}
        />
      );
    }
    if (notice === null) return <ActivityIndicator style={styles.loading} color={colors.primary} />;

    const edited = notice.updatedAt.slice(0, 10) !== notice.createdAt.slice(0, 10);
    return (
      <Card style={styles.card}>
        <View style={styles.heading}>
          <View style={styles.badges}>
            <Badge label={notice.category} tone="neutral" />
            {!notice.published ? <Badge label="비공개" /> : null}
          </View>
          <Text style={styles.title}>{notice.title}</Text>
          <Text style={styles.date}>
            {formatNoticeDate(notice.createdAt)}
            {edited ? ` · ${formatNoticeDate(notice.updatedAt)} 수정` : ''}
          </Text>
        </View>
        <View style={styles.divider} />
        <Text style={styles.body}>{notice.content}</Text>
      </Card>
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader title="공지사항" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>{renderBody()}</ScrollView>

      {admin && notice ? (
        <View style={styles.footer}>
          {actionError ? <Text style={styles.actionError}>{actionError}</Text> : null}
          <View style={styles.footerButtons}>
            <Button
              size="md"
              variant="secondary"
              title="삭제"
              disabled={busy}
              onPress={onDelete}
              style={styles.footerButton}
            />
            <Button size="md" title="수정" disabled={busy} onPress={onEdit} style={styles.footerButton} />
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  content: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  loading: {
    paddingVertical: spacing.xxl,
  },
  card: {
    gap: spacing.lg,
  },
  heading: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  title: {
    ...typography.sectionTitle,
    color: colors.textTitle,
  },
  date: {
    ...typography.caption12,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  body: {
    ...typography.infoBody,
    color: colors.textBody,
  },
  footer: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.white,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerButton: {
    flex: 1,
  },
  actionError: {
    ...typography.small,
    marginBottom: spacing.sm,
    textAlign: 'center',
    color: colors.danger,
  },
});
