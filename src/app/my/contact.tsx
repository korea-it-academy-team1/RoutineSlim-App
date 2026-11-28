import { router } from 'expo-router';

import { useChat } from '@/features/inquiry/hooks/useChat';
import { ChatScreen } from '@/features/inquiry/screens/ChatScreen';

/** 마이 > 문의하기 (AI 챗봇) */
export default function ContactRoute() {
  const { messages, loadingHistory, sending, error, sendMessage, reloadHistory } = useChat();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/my'));

  return (
    <ChatScreen
      messages={messages}
      loadingHistory={loadingHistory}
      sending={sending}
      error={error}
      onSend={sendMessage}
      onRetryHistory={() => void reloadHistory()}
      onBack={goBack}
    />
  );
}