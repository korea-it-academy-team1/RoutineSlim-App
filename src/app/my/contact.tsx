import { router } from 'expo-router';

import { useInquiryChat } from '@/features/support/hooks/useInquiryChat';
import { InquiryChatScreen } from '@/features/support/screens/InquiryChatScreen';

/** 마이 > 문의하기 (AI 챗봇) */
export default function ContactRoute() {
  const chat = useInquiryChat();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/my'));

  return (
    <InquiryChatScreen
      turns={chat.turns}
      loadError={chat.loadError}
      onRetryLoad={chat.reload}
      hasMore={chat.hasMore}
      loadingMore={chat.loadingMore}
      onLoadMore={() => void chat.loadMore()}
      sending={chat.sending}
      onSend={(question) => void chat.send(question)}
      onRetryTurn={chat.retry}
      onBack={goBack}
    />
  );
}
