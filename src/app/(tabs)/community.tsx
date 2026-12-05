import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { useCommunityPosts } from '@/features/community/hooks/useCommunityPosts';
import { CommunityScreen } from '@/features/community/screens/CommunityScreen';
import type { CommunityBoard } from '@/features/community/types';

/** [커뮤니티 검색 - 권기쁨] 입력을 멈추고 이만큼 지나면 검색한다 (글자마다 서버를 부르지 않게) */
const SEARCH_DELAY_MS = 300;

export default function CommunityRoute() {
  const [board, setBoard] = useState<CommunityBoard>('party');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setKeyword(searchQuery.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { posts, error, reload } = useCommunityPosts(board, keyword);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery('');
    setKeyword('');
  };

  return (
    <CommunityScreen
      board={board}
      onChangeBoard={setBoard}
      posts={posts}
      errorMessage={error?.message}
      onRetry={reload}
      onPressSearch={() => setSearchOpen(true)}
      searchOpen={searchOpen}
      searchQuery={searchQuery}
      onChangeSearchQuery={setSearchQuery}
      onCloseSearch={closeSearch}
      searchedKeyword={keyword}
      onPressPost={(post) => router.push({ pathname: '/community/[id]', params: { id: post.id } })}
      onPressWrite={() => router.push('/community/write')}
    />
  );
}
