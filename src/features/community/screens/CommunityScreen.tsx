import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ChevronDownIcon from '@/assets/icons/chevron-down.svg';
import SearchIcon from '@/assets/icons/search.svg';
import SquarePenIcon from '@/assets/icons/square-pen.svg';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { FAB_CONTENT_INSET, FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { colors, spacing, typography } from '@/theme';

import { BOARD_OPTIONS } from '../boards';
import { GeneralPostCard } from '../components/GeneralPostCard';
import { PartyPostCard } from '../components/PartyPostCard';
import type { CommunityBoard, CommunityPost } from '../types';

type CommunityScreenProps = {
  /** 선택한 게시판. 게시판별로 서버에서 불러오도록 route 가 상태를 가진다 */
  board: CommunityBoard;
  onChangeBoard: (board: CommunityBoard) => void;
  /** 선택한 게시판의 게시글 (서버). 불러오는 중이면 null */
  posts: CommunityPost[] | null;
  /** 불러오기 실패 문구. 있으면 목록 대신 '다시 시도' 안내 */
  errorMessage?: string;
  onRetry?: () => void;
  onPressSearch?: () => void;
  onPressServiceFilter?: () => void;
  onPressSort?: () => void;
  onPressPost?: (post: CommunityPost) => void;
  onPressWrite?: () => void;
};

export function CommunityScreen({
  board,
  onChangeBoard,
  posts,
  errorMessage,
  onRetry,
  onPressSearch,
  onPressServiceFilter,
  onPressSort,
  onPressPost,
  onPressWrite,
}: CommunityScreenProps) {
  // 서비스 필터·정렬 줄은 파티원 모집 게시판에만 있다 (Figma)
  const isParty = board === 'party';
  const now = new Date().toISOString();

  const renderEmpty = () => {
    if (errorMessage) {
      return (
        <EmptyState
          title="게시글을 불러오지 못했어요"
          description={errorMessage}
          actionLabel="다시 시도"
          onPressAction={onRetry}
        />
      );
    }
    if (posts === null) return <ActivityIndicator style={styles.loading} color={colors.ink} />;
    return <Text style={styles.empty}>아직 게시글이 없어요</Text>;
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <PageHeader
        title="커뮤니티"
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="검색" onPress={onPressSearch} style={styles.iconButton}>
            <SearchIcon width={22} height={22} />
          </Pressable>
        }
      />

      <View style={styles.body}>
        <FlatList
          data={posts ?? []}
          keyExtractor={(post) => post.id}
          contentContainerStyle={styles.content}
          ItemSeparatorComponent={Separator}
          ListHeaderComponent={
            <View style={styles.header}>
              <SegmentedControl options={BOARD_OPTIONS} value={board} onChange={onChangeBoard} />
              {isParty ? (
                <View style={styles.filters}>
                  <Pressable accessibilityRole="button" onPress={onPressServiceFilter} style={styles.serviceFilter}>
                    <Text style={styles.serviceFilterText}>전체 서비스</Text>
                    <ChevronDownIcon width={14} height={14} />
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={onPressSort} style={styles.sortButton}>
                    <Text style={styles.sort}>최신순</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={renderEmpty()}
          renderItem={({ item }) =>
            item.board === 'party' ? (
              <PartyPostCard post={item} now={now} onPress={() => onPressPost?.(item)} />
            ) : (
              <GeneralPostCard post={item} now={now} onPress={() => onPressPost?.(item)} />
            )
          }
        />

        <FloatingActionButton
          accessibilityLabel="글쓰기"
          icon={<SquarePenIcon width={24} height={24} />}
          onPress={onPressWrite}
        />
      </View>
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  body: {
    flex: 1,
  },
  // 검색 아이콘 터치 영역 44 (헤더 오른쪽 여백에 맞춰 안쪽으로 당긴다)
  iconButton: {
    width: 44,
    height: 44,
    marginRight: -11,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  content: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: FAB_CONTENT_INSET,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  serviceFilter: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  serviceFilterText: {
    ...typography.label14,
    color: colors.textTitle,
  },
  sortButton: {
    minHeight: 44,
    justifyContent: 'center',
  },
  sort: {
    ...typography.body13Medium,
    color: colors.textSecondary,
  },
  separator: {
    height: spacing.md,
  },
  loading: {
    paddingVertical: 48,
  },
  empty: {
    ...typography.captionSm,
    paddingVertical: 48,
    textAlign: 'center',
    color: colors.textSubtle,
  },
});
