import { authorizedRequest } from '@/features/auth/authorizedRequest';

export type ChatRole = 'user' | 'assistant';

export type ChatMessageRequest = {
  role: ChatRole;
  content: string;
};

export type InquiryChatRequest = {
  messages: ChatMessageRequest[];
};

export type InquiryChatResponse = {
  choices: {
    message: {
      role: ChatRole;
      content: string;
    };
  }[];
};

export type ChatHistoryItemDto = {
  chatId: number;
  memberId: string;
  question: string;
  answer: string;
  createdAt: string;
};

export type ChatHistoryPageDto = {
  content: ChatHistoryItemDto[];
  first: boolean;
  last: boolean;
  number: number;
  numberOfElements: number;
  totalElements: number;
};

/** AI 챗봇 질문하기 */
export async function askChatbot(question: string): Promise<string> {
  const body: InquiryChatRequest = {
    messages: [{ role: 'user', content: question }],
  };
  const response = await authorizedRequest<InquiryChatResponse>('/inquiry/chat', {
    method: 'POST',
    body,
  });
  return response.choices[0]?.message?.content ?? '';
}

/** 내 대화 기록 조회 (최신순 페이지네이션) */
export function getChatHistory(page = 0): Promise<ChatHistoryPageDto> {
  return authorizedRequest<ChatHistoryPageDto>(`/inquiry/history?page=${page}`);
}