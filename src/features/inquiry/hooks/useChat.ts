import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/api/client';

import { askChatbot, getChatHistory, type ChatRole } from '../api/inquiryApi';

export type ChatBubble = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt?: string;
};

export function useChat() {
  const [messages, setMessages] = useState<ChatBubble[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    setError(null);
    try {
      const pageData = await getChatHistory(0);
      // 서버는 최신순(내림차순)으로 주므로 오래된 순(오름차순)으로 뒤집어서 말풍선 변환
      const ordered = [...pageData.content].reverse();
      const bubbles: ChatBubble[] = [];

      for (const item of ordered) {
        bubbles.push({
          id: `history-${item.chatId}-q`,
          role: 'user',
          content: item.question,
          createdAt: item.createdAt,
        });
        bubbles.push({
          id: `history-${item.chatId}-a`,
          role: 'assistant',
          content: item.answer,
          createdAt: item.createdAt,
        });
      }

      setMessages(bubbles);
    } catch (e) {
      const message = e instanceof ApiError ? e.message : '대화 기록을 불러오지 못했어요.';
      setError(message);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || sending) return;

      setError(null);
      setSending(true);

      const userBubble: ChatBubble = {
        id: `local-q-${Date.now()}`,
        role: 'user',
        content: trimmed,
      };
      setMessages((prev) => [...prev, userBubble]);

      try {
        const answer = await askChatbot(trimmed);
        const assistantBubble: ChatBubble = {
          id: `local-a-${Date.now()}`,
          role: 'assistant',
          content: answer,
        };
        setMessages((prev) => [...prev, assistantBubble]);
      } catch (e) {
        const message = e instanceof ApiError ? e.message : '답변을 받지 못했어요. 잠시 후 다시 시도해 주세요.';
        setError(message);
      } finally {
        setSending(false);
      }
    },
    [sending],
  );

  return {
    messages,
    loadingHistory,
    sending,
    error,
    sendMessage,
    reloadHistory: loadHistory,
  };
}