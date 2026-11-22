/**
 * 고객센터 API (공지사항)
 * 서버: RoutineSlim-Server SupportController·AdminContentController (Flyway V10·V11)
 * - 일반 조회(/api/v1/support)는 공개된 공지만 준다. 없는 공지도 400.
 * - 관리자 API(/api/v1/admin/content/notice)는 member.role = ADMIN 만 된다. 아니면 403.
 */
import { authorizedRequest } from '@/features/auth/authorizedRequest';

const BASE = '/api/v1/support';
const ADMIN_BASE = '/api/v1/admin/content/notice';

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
export function getNotices() {
  return authorizedRequest<NoticeDto[]>(`${BASE}/notices`);
}

export function getNotice(id: string) {
  return authorizedRequest<NoticeDto>(`${BASE}/notices/${id}`);
}

/** 관리자인지 (웹 관리자 메뉴와 같은 API) */
export async function getIsAdmin() {
  const { admin } = await authorizedRequest<{ admin: boolean }>('/api/v1/community/moderation');
  return admin;
}

/** 관리자: 비공개 포함 목록 */
export function getAdminNotices() {
  return authorizedRequest<NoticeDto[]>(ADMIN_BASE);
}

/** 관리자: 비공개 포함 1건 */
export function getAdminNotice(id: string) {
  return authorizedRequest<NoticeDto>(`${ADMIN_BASE}/${id}`);
}

export function createNotice(body: NoticeRequestDto) {
  return authorizedRequest<NoticeDto>(ADMIN_BASE, { method: 'POST', body });
}

export function updateNotice(id: string, body: NoticeRequestDto) {
  return authorizedRequest<NoticeDto>(`${ADMIN_BASE}/${id}`, { method: 'PUT', body });
}

export async function deleteNotice(id: string) {
  await authorizedRequest<null>(`${ADMIN_BASE}/${id}`, { method: 'DELETE' });
}
