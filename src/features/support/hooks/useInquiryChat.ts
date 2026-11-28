import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/api/client';

import { askChatbot, getChatHistory, type ChatHistoryDto } from '../api/inquiryApi';

/** 질문 1개와 답변 1개를 한 묶음으로 보여 준다 */
export type ChatTurn = {
  /** 서버 chatId. 보내는 중이면 'pending-…' */
  key: string;
  question: string;
  /** 답변을 기다리는 중이면 null */
  answer: string | null;
  /** 'YYYY-MM-DDTHH:mm:ss'. 보내는 중이면 null */
  createdAt: string | null;
  /** 보내기 실패 문구 (서버 detail) */
  error?: string;
};

const errorMessage = (e: unknown, fallback: string) =>
  e instanceof ApiError || e instanceof Error ? e.message : fallback;

const toTurn = (h: ChatHistoryDto): ChatTurn => ({
  key: String(h.chatId),
  question: h.question,
  answer: h.answer,
  createdAt: h.createdAt,
});

/** 서버 시각 형식 (createdAt 과 같게 맞춰 정렬·표시에 쓴다) */
function nowDateTime() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * 문의하기 챗봇 대화.
 * turns 는 최신순(화면은 inverted 목록이라 맨 아래가 최신). 처음 불러오기 전에는 null.
 * loadMore 로 예전 기록을 20개씩 더 불러온다.
 */
export function useInquiryChat() {
  const [turns, setTurns] = useState<ChatTurn[] | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sending, setSending] = useState(false);
  /** 다음에 불러올 페이지. 렌더에 쓰지 않아 ref 로 둔다 */
  const nextPage = useRef(0);
  const pendingSeq = useRef(0);

  /** 첫 페이지를 다시 불러오면 1 씩 늘려 이펙트를 다시 돌린다 */
  const [loadSeq, setLoadSeq] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getChatHistory(0)
      .then(({ items, last }) => {
        if (cancelled) return;
        nextPage.current = 1;
        setTurns(items.map(toTurn));
        setHasMore(!last);
      })
      .catch((e: unknown) => {
        if (!cancelled) setLoadError(errorMessage(e, '문의 기록을 불러오지 못했어요.'));
      });
    return () => {
      cancelled = true;
    };
  }, [loadSeq]);

  /** 불러오기 실패 후 '다시 시도' */
  const reload = useCallback(() => {
    setLoadError(undefined);
    setTurns(null);
    setLoadSeq((n) => n + 1);
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const { items, last } = await getChatHistory(nextPage.current);
      nextPage.current += 1;
      setTurns((prev) => {
        // 그사이 새 질문을 보내 페이지가 밀렸을 수 있어 이미 있는 기록은 빼고 붙인다
        const known = new Set(prev?.map((t) => t.key));
        return [...(prev ?? []), ...items.map(toTurn).filter((t) => !known.has(t.key))];
      });
      setHasMore(!last);
    } catch {
      // 예전 기록을 더 못 불러온 것은 조용히 넘긴다 (스크롤하면 다시 시도)
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore]);

  /** 질문 보내기. 실패하면 그 질문 아래에 오류를 보여 주고, retry 로 다시 보낼 수 있다 */
  const send = useCallback(async (text: string, retryKey?: string) => {
    const question = text.trim();
    if (!question) return;
    const key = retryKey ?? `pending-${++pendingSeq.current}`;

    setSending(true);
    setTurns((prev) => {
      const pending: ChatTurn = { key, question, answer: null, createdAt: null };
      const rest = (prev ?? []).filter((t) => t.key !== key);
      return [pending, ...rest];
    });

    try {
      const answer = await askChatbot(question);
      setTurns((prev) =>
        (prev ?? []).map((t) => (t.key === key ? { ...t, answer, createdAt: nowDateTime() } : t)),
      );
      // 다음 페이지 번호가 한 칸 밀린다 (중복은 loadMore 에서 거른다)
    } catch (e) {
      const error = errorMessage(e, '답변을 받지 못했어요. 잠시 후 다시 시도해 주세요.');
      setTurns((prev) => (prev ?? []).map((t) => (t.key === key ? { ...t, error } : t)));
    } finally {
      setSending(false);
    }
  }, []);

  const retry = useCallback((turn: ChatTurn) => void send(turn.question, turn.key), [send]);

  return { turns, loadError, reload, hasMore, loadingMore, loadMore, sending, send, retry };
}
