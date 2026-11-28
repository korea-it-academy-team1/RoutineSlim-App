/**
 * 고객센터 API (공지사항)
 *
 * 서버: RoutineSlim-Server feat/notice 브랜치 (SupportController, AdminContentController, Flyway V10·V11)
 * 요청은 authorizedRequest (@/features/auth/authorizedRequest) 로 보낸다. 로그인한 회원의 X-Member-Id 헤더를 붙여 준다.
 * 응답은 DTO 그대로, 오류는 ProblemDetail → authorizedRequest 가 ApiError 로 던진다 (message = 서버 detail)
 * 일반 조회(/api/v1/support)는 공개된 공지만 준다. 없거나 비공개인 공지는 400.
 * 관리자 API(/api/v1/admin/content/notice)는 member.role = ADMIN 만 된다. 아니면 403.
 */
import { authorizedRequest } from '@/features/auth/authorizedRequest';

/** 서버 SupportContentDTO */
export type NoticeDto = {
  id: number;
  /** 분류 (예: 이용 안내, 업데이트, 점검) */
  category: string;
  title: string;
  content: string;
  /** 일반 조회는 항상 true. 관리자 조회는 비공개 공지도 온다 */
  published: boolean;
  /** 'YYYY-MM-DDTHH:mm:ss' (시간대 없음, 한국 시간) */
  createdAt: string;
  /** 수정한 적 없으면 createdAt 과 같다 */
  updatedAt: string;
};

/** 서버 SupportContentRequestDTO (작성·수정 공통) */
export type NoticeRequestDto = {
  /** 200자 이하 */
  title: string;
  /** 30자 이하 */
  category: string;
  /** 10,000자 이하 */
  content: string;
  published: boolean;
};

/** 공지사항 목록 (공개된 것만, 최신순) */
export function getNotices(): Promise<NoticeDto[]> {
  return authorizedRequest<NoticeDto[]>('/api/v1/support/notices');
}

/** 공지사항 1건 (공개된 것만, 없거나 비공개면 400) */
export function getNotice(id: string): Promise<NoticeDto> {
  return authorizedRequest<NoticeDto>(`/api/v1/support/notices/${id}`);
}

/** 관리자인지 (웹 관리자 메뉴와 같은 API) */
export async function getIsAdmin(): Promise<boolean> {
  const res = await authorizedRequest<{ admin: boolean }>('/api/v1/community/moderation');
  return res.admin;
}

/** 관리자: 비공개 포함 목록 (관리자가 아니면 403) */
export function getAdminNotices(): Promise<NoticeDto[]> {
  return authorizedRequest<NoticeDto[]>('/api/v1/admin/content/notice');
}

/** 관리자: 비공개 포함 1건 (수정 화면에서 기존 값 불러오기) */
export function getAdminNotice(id: string): Promise<NoticeDto> {
  return authorizedRequest<NoticeDto>(`/api/v1/admin/content/notice/${id}`);
}

/** 관리자: 작성 (제목·분류·내용이 비었거나 너무 길면 400, detail 에 이유) */
export function createNotice(body: NoticeRequestDto): Promise<NoticeDto> {
  return authorizedRequest<NoticeDto>('/api/v1/admin/content/notice', { method: 'POST', body });
}

/** 관리자: 수정 */
export function updateNotice(id: string, body: NoticeRequestDto): Promise<NoticeDto> {
  return authorizedRequest<NoticeDto>(`/api/v1/admin/content/notice/${id}`, { method: 'PUT', body });
}

/** 관리자: 삭제 (204 본문 없음) */
export async function deleteNotice(id: string): Promise<void> {
  await authorizedRequest<null>(`/api/v1/admin/content/notice/${id}`, { method: 'DELETE' });
}