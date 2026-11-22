import { Fragment } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ChevronRight from '@/assets/icons/chevron-right-light.svg';
import { BackHeader } from '@/components/common/BackHeader';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { colors, spacing, typography } from '@/theme';

import type { NoticeDto } from '../api/supportApi';
import { formatNoticeDate } from '../utils/noticeDate';

type NoticeListScreenProps = {
  /** 공지사항 (서버, 최신순). 불러오는 중이면 null */
  notices: NoticeDto[] | null;
  loadError?: string;
  onRetry?: () => void;
  onBack: () => void;
  onPressNotice: (id: string) => void;
  /** 관리자면 헤더에 '작성'이 보이고, 비공개 공지에 배지가 붙는다 */
  admin?: boolean;
  onWrite?: () => void;
};

/** 마이 > 공지사항. Figma 시안이 없어 마이 화면 목록 카드 형태를 따른다 */
export function NoticeListScreen({
  notices,
  loadError,
  onRetry,
  onBack,
  onPressNotice,
  admin = false,
  onWrite,
}: NoticeListScreenProps) {
  const renderBody = () => {
    if (loadError) {
      return (
        <EmptyState
          title="공지사항을 불러오지 못했어요"
          description={loadError}
          actionLabel="다시 시도"
          onPressAction={onRetry}
        />
      );
    }
    if (notices === null) return <ActivityIndicator style={styles.loading} color={colors.primary} />;
    if (notices.length === 0) {
      return admin ? (
        <EmptyState title="등록된 공지사항이 없어요" actionLabel="공지 작성하기" onPressAction={onWrite} />
      ) : (
        <EmptyState title="등록된 공지사항이 없어요" />
      );
    }

    return (
      <Card style={styles.listCard}>
        {notices.map((notice, index) => (
          <Fragment key={notice.id}>
            {index > 0 ? <View style={styles.divider} /> : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => onPressNotice(String(notice.id))}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.texts}>
                <View style={styles.meta}>
                  <Badge label={notice.category} tone="neutral" />
                  {!notice.published ? <Badge label="비공개" /> : null}
                  <Text style={styles.date}>{formatNoticeDate(notice.createdAt)}</Text>
                </View>
                <Text style={styles.title} numberOfLines={2}>
                  {notice.title}
                </Text>
              </View>
              <ChevronRight width={7.8} height={13.8} />
            </Pressable>
          </Fragment>
        ))}
      </Card>
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader
        title="공지사항"
        onBack={onBack}
        right={
          admin ? (
            <Pressable accessibilityRole="button" accessibilityLabel="공지 작성" hitSlop={8} onPress={onWrite}>
              <Text style={styles.headerAction}>작성</Text>
            </Pressable>
          ) : undefined
        }
      />
      <ScrollView contentContainerStyle={styles.content}>{renderBody()}</ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  content: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  loading: {
    paddingVertical: spacing.xxl,
  },
  headerAction: {
    ...typography.label14,
    color: colors.primary,
  },
  listCard: {
    gap: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.6,
  },
  texts: {
    flex: 1,
    gap: spacing.sm,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  date: {
    ...typography.caption12,
    color: colors.textMuted,
  },
  title: {
    ...typography.listTitleLg,
    color: colors.textPrimary,
  },
});
