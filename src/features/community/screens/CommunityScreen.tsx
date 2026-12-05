import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ChevronDownIcon from '@/assets/icons/chevron-down.svg';
import SearchIcon from '@/assets/icons/search.svg';
import SquarePenIcon from '@/assets/icons/square-pen.svg';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { FAB_CONTENT_INSET, FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { colors, radius, spacing, typography } from '@/theme';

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
  /** [커뮤니티 검색 - 권기쁨] 검색창이 열려 있는지 (🔍 를 누르면 열린다) */
  searchOpen?: boolean;
  /** 검색창에 입력한 글자 */
  searchQuery?: string;
  onChangeSearchQuery?: (text: string) => void;
  /** 검색창 닫기 (검색어도 지운다) */
  onCloseSearch?: () => void;
  /** 실제로 검색한 글자 (결과가 없을 때 문구에 쓴다) */
  searchedKeyword?: string;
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
  searchOpen = false,
  searchQuery = '',
  onChangeSearchQuery,
  onCloseSearch,
  searchedKeyword = '',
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
    if (searchedKeyword.trim()) {
      return <Text style={styles.empty}>{`'${searchedKeyword.trim()}' 검색 결과가 없어요`}</Text>;
    }
    return <Text style={styles.empty}>아직 게시글이 없어요</Text>;
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <PageHeader
        title="커뮤니티"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={searchOpen ? '검색 닫기' : '검색'}
            onPress={searchOpen ? onCloseSearch : onPressSearch}
            style={styles.iconButton}
          >
            <SearchIcon width={22} height={22} />
          </Pressable>
        }
      />

      {searchOpen ? (
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <SearchIcon width={16} height={16} />
            <TextInput
              value={searchQuery}
              onChangeText={onChangeSearchQuery}
              placeholder="제목, 내용, 서비스 이름으로 검색"
              placeholderTextColor={colors.textPlaceholder}
              autoFocus
              returnKeyType="search"
              maxLength={50}
              accessibilityLabel="커뮤니티 검색어"
              style={styles.searchInput}
            />
          </View>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={onCloseSearch}>
            <Text style={styles.searchCancel}>취소</Text>
          </Pressable>
        </View>
      ) : null}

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
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    ...typography.small,
    flex: 1,
    color: colors.textTitle,
    paddingVertical: 0,
  },
  searchCancel: {
    ...typography.small,
    color: colors.textSubtle,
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
