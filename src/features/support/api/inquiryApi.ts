/**
 * 문의하기 AI 챗봇 API
 * 서버: RoutineSlim-Server ChatbotController (/inquiry, Flyway chat_history)
 * - 질문을 보내면 서버가 Groq AI 에 물어보고, 질문·답변을 DB 에 저장한 뒤 답변을 돌려준다.
 * - 서버가 안내문(system)과 모델을 직접 붙이므로, 앱은 마지막 메시지에 사용자 질문만 담아 보낸다.
 * - 오류: 질문이 비면 400, AI 사용량 초과 429, AI 서비스 장애 503, 그 밖 500/502 (서버 detail 문구를 그대로 보여 준다)
 */
import { authorizedRequest } from '@/features/auth/authorizedRequest';

const BASE = '/inquiry';

/** 서버 ChatHistoryDTO */
export type ChatHistoryDto = {
  chatId: number;
  question: string;
  answer: string;
  /** 'YYYY-MM-DDTHH:mm:ss' (시간대 없음, 한국 시간) */
  createdAt: string;
};

/**
 * 서버 Page<ChatHistoryDTO>. 한 페이지 20개, 최신순.
 * 서버 페이지 직렬화 설정에 따라 last 가 바로 오거나 page 안에 들어 있어서 둘 다 받는다.
 */
type ChatHistoryPageDto = {
  content: ChatHistoryDto[];
  last?: boolean;
  page?: { number: number; totalPages: number };
};

/** 서버 ChatResponseDTO (Groq 응답 형식 그대로) */
type ChatResponseDto = {
  choices: { message: { role: string; content: string } }[];
};

/** 내 채팅 기록 한 페이지 (0부터, 최신순) */
export async function getChatHistory(page: number) {
  const data = await authorizedRequest<ChatHistoryPageDto>(`${BASE}/history?page=${page}`);
  const last = data.last ?? (data.page ? data.page.number + 1 >= data.page.totalPages : true);
  return { items: data.content, last };
}

/** 질문을 보내고 AI 답변 문장을 받는다 */
export async function askChatbot(question: string) {
  const data = await authorizedRequest<ChatResponseDto>(`${BASE}/chat`, {
    method: 'POST',
    body: { messages: [{ role: 'user', content: question }] },
  });
  return data.choices[0]?.message.content ?? '';
}
