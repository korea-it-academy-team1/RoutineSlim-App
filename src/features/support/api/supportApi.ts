/**
 * 고객센터 API (공지사항) — [구현 예정] 서버 연결 전이라 지금은 더미 데이터(../dummy/dummyNotices)를 쓴다.
 * 각 함수의 TODO 를 보고 서버 호출로 바꾼다. 다 바꾸면 dummy import 를 지운다.
 *
 * 서버: RoutineSlim-Server feat/notice 브랜치 (SupportController, AdminContentController, Flyway V10·V11)
 * - 요청은 authorizedRequest (@/features/auth/authorizedRequest) 로 보낸다. 로그인한 회원의 X-Member-Id 헤더를 붙여 준다.
 *   예시 형태는 다른 도메인 API 를 참고 (src/features/usage/api/cleanupApi.ts 등)
 * - 응답은 DTO 그대로, 오류는 ProblemDetail → authorizedRequest 가 ApiError 로 던진다 (message = 서버 detail)
 * - 일반 조회(/api/v1/support)는 공개된 공지만 준다. 없거나 비공개인 공지는 400.
 * - 관리자 API(/api/v1/admin/content/notice)는 member.role = ADMIN 만 된다. 아니면 403.
 */
import { DUMMY_IS_ADMIN, dummyNoticeStore } from '../dummy/dummyNotices';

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

/**
 * 공지사항 목록 (공개된 것만, 최신순)
 * TODO: GET /api/v1/support/notices → NoticeDto[]
 */
export async function getNotices(): Promise<NoticeDto[]> {
  return dummyNoticeStore.list(false);
}

/**
 * 공지사항 1건 (공개된 것만)
 * TODO: GET /api/v1/support/notices/{id} → NoticeDto (없거나 비공개면 400)
 */
export async function getNotice(id: string): Promise<NoticeDto> {
  return dummyNoticeStore.find(id, false);
}

/**
 * 관리자인지 (웹 관리자 메뉴와 같은 API)
 * TODO: GET /api/v1/community/moderation → { admin: boolean } 를 받아 admin 값을 돌려준다
 */
export async function getIsAdmin(): Promise<boolean> {
  return DUMMY_IS_ADMIN;
}

/**
 * 관리자: 비공개 포함 목록
 * TODO: GET /api/v1/admin/content/notice → NoticeDto[] (관리자가 아니면 403)
 */
export async function getAdminNotices(): Promise<NoticeDto[]> {
  return dummyNoticeStore.list(true);
}

/**
 * 관리자: 비공개 포함 1건 (수정 화면에서 기존 값 불러오기)
 * TODO: GET /api/v1/admin/content/notice/{id} → NoticeDto
 */
export async function getAdminNotice(id: string): Promise<NoticeDto> {
  return dummyNoticeStore.find(id, true);
}

/**
 * 관리자: 작성
 * TODO: POST /api/v1/admin/content/notice, body = NoticeRequestDto → 201 + 만든 NoticeDto
 *       (제목·분류·내용이 비었거나 너무 길면 400, detail 에 이유)
 */
export async function createNotice(body: NoticeRequestDto): Promise<NoticeDto> {
  return dummyNoticeStore.create(body);
}

/**
 * 관리자: 수정
 * TODO: PUT /api/v1/admin/content/notice/{id}, body = NoticeRequestDto → 수정된 NoticeDto
 */
export async function updateNotice(id: string, body: NoticeRequestDto): Promise<NoticeDto> {
  return dummyNoticeStore.update(id, body);
}

/**
 * 관리자: 삭제
 * TODO: DELETE /api/v1/admin/content/notice/{id} → 204 (본문 없음)
 */
export async function deleteNotice(id: string): Promise<void> {
  dummyNoticeStore.remove(id);
}
