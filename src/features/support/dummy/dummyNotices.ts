/**
 * [임시 더미] 서버 연결 전까지 공지사항 화면을 띄우기 위한 메모리 데이터.
 * 작성·수정·삭제도 이 배열에만 반영되고, 앱을 새로고침하면 처음 상태로 돌아간다.
 *
 * TODO: supportApi.ts 와 useNotices.ts 를 서버에 연결하고 나면 이 파일(dummy 폴더)은 지운다.
 * (CLAUDE.md: 화면 데이터는 서버 API 로만 받는다 — 더미는 구현하는 동안만 쓴다)
 */
import { ApiError } from '@/api/client';

import type { NoticeDto, NoticeRequestDto } from '../api/supportApi';

/** true 면 관리자 화면(작성·수정·삭제, 비공개 공지), false 면 일반 회원 화면 */
export const DUMMY_IS_ADMIN = true;

let notices: NoticeDto[] = [
  {
    id: 6,
    category: '정책',
    title: '개인정보 처리방침 개정 안내',
    content: '개인정보 처리방침이 일부 개정될 예정입니다. (비공개 테스트용 공지)',
    published: false,
    createdAt: '2026-11-21T10:00:00',
    updatedAt: '2026-11-21T10:00:00',
  },
  {
    id: 5,
    category: '업데이트',
    title: '사용량 점검과 정리 목록 활용법',
    content:
      "마이 > 사용량 점검에서 구독마다 얼마나 쓰는지 체크해 보세요.\n'거의 안 씀', '안 씀'으로 체크한 구독은 정리 후보로 모아 드려요.\n\n정리 방법을 고르고 정리 목록에 담아 두면 결제일 3일 전에 다시 알려 드릴게요.",
    published: true,
    createdAt: '2026-11-20T10:00:00',
    updatedAt: '2026-11-20T10:00:00',
  },
  {
    id: 4,
    category: '업데이트',
    title: '커뮤니티 파티 참여 기능이 추가됐어요',
    content:
      '이제 파티원 모집 글에서 바로 참여 요청을 보낼 수 있어요.\n\n작성자는 글 상세에서 참여 요청을 수락하거나 거절할 수 있고, 인원이 다 차면 자동으로 모집이 마감돼요.',
    published: true,
    createdAt: '2026-11-19T10:00:00',
    updatedAt: '2026-11-20T15:30:00',
  },
  {
    id: 3,
    category: '점검',
    title: '11월 정기 점검 안내 (11/28 02:00~04:00)',
    content:
      '서비스 안정화를 위한 정기 점검이 진행됩니다.\n\n- 일시: 11월 28일(금) 02:00 ~ 04:00\n- 내용: 서버 점검 및 데이터베이스 최적화\n\n점검 시간에는 앱과 웹 이용이 잠시 제한돼요.',
    published: true,
    createdAt: '2026-11-18T10:00:00',
    updatedAt: '2026-11-18T10:00:00',
  },
  {
    id: 2,
    category: '이용 안내',
    title: '영수증 스캔으로 구독 추가하기',
    content:
      "구독 추가 화면에서 '영수증 스캔'을 누르면 결제 문자나 영수증 사진으로 서비스 이름과 금액을 자동으로 채워 드려요.",
    published: true,
    createdAt: '2026-11-07T10:00:00',
    updatedAt: '2026-11-07T10:00:00',
  },
  {
    id: 1,
    category: '이용 안내',
    title: '루틴슬림 서비스 오픈 안내',
    content:
      '안녕하세요, 루틴슬림입니다.\n\n흩어져 있던 구독 결제를 한곳에서 관리할 수 있는 루틴슬림이 문을 열었어요.',
    published: true,
    createdAt: '2026-11-01T10:00:00',
    updatedAt: '2026-11-01T10:00:00',
  },
];

/** 서버와 같은 'YYYY-MM-DDTHH:mm:ss' (시간대 없음) */
const nowText = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

/** 서버처럼 없는 공지는 400 */
const notFound = () => new ApiError('HTTP_400', '공지사항을 찾을 수 없습니다.', 400);

export const dummyNoticeStore = {
  /** 최신순. includeUnpublished 가 false 면 공개된 것만 */
  list(includeUnpublished: boolean) {
    return notices.filter((n) => includeUnpublished || n.published);
  },

  find(id: string, includeUnpublished: boolean) {
    const notice = notices.find((n) => String(n.id) === id && (includeUnpublished || n.published));
    if (!notice) throw notFound();
    return notice;
  },

  create(body: NoticeRequestDto) {
    const now = nowText();
    const notice: NoticeDto = {
      ...body,
      id: Math.max(0, ...notices.map((n) => n.id)) + 1,
      createdAt: now,
      updatedAt: now,
    };
    notices = [notice, ...notices];
    return notice;
  },

  update(id: string, body: NoticeRequestDto) {
    const notice = { ...this.find(id, true), ...body, updatedAt: nowText() };
    notices = notices.map((n) => (n.id === notice.id ? notice : n));
    return notice;
  },

  remove(id: string) {
    this.find(id, true);
    notices = notices.filter((n) => String(n.id) !== id);
  },
};
