/*
 * [서비스 이름 자동완성 - 권기쁨] 많이 쓰는 구독 서비스 목록
 *
 * - 서비스 이름 칸에서 '넷플' 처럼 일부만 쳐도 '넷플릭스' 를 추천하고, ▼ 를 누르면 전체 목록을 보여 준다
 * - price 는 서버 기본 프리셋(V2__seed_categories_presets.sql)에 있는 서비스만 넣었다.
 *   나머지는 요금제가 여러 개라 금액을 비워 두고 사용자가 입력한다
 * - name 은 서버 프리셋 이름과 똑같이 써야 영수증 인식·로고(serviceBrands.ts)와 맞는다
 */
import type { SubscriptionCategory } from './types';

export type PopularService = {
  name: string;
  category: SubscriptionCategory;
  /** 기본 월 금액(원). 모르면 없음 */
  price?: number;
  /** 검색용 다른 이름 (영문, 줄임말) */
  aliases?: string[];
};

export const POPULAR_SERVICES: PopularService[] = [
  { name: '넷플릭스', category: 'ott', price: 17000, aliases: ['netflix', '넷플'] },
  { name: 'YouTube Premium', category: 'ott', price: 14900, aliases: ['유튜브', '유튜브 프리미엄', 'youtube'] },
  { name: '디즈니+', category: 'ott', price: 9900, aliases: ['디즈니플러스', 'disney'] },
  { name: '티빙', category: 'ott', aliases: ['tving'] },
  { name: '쿠팡플레이', category: 'ott', aliases: ['coupang play'] },
  { name: '웨이브', category: 'ott', aliases: ['wavve'] },
  { name: '왓챠', category: 'ott', aliases: ['watcha'] },
  { name: '스포티파이', category: 'music', price: 10900, aliases: ['spotify'] },
  { name: '멜론', category: 'music', aliases: ['melon'] },
  { name: '지니뮤직', category: 'music', aliases: ['지니', 'genie'] },
  { name: 'iCloud+', category: 'cloud', price: 1100, aliases: ['아이클라우드', 'icloud'] },
  { name: 'Google One', category: 'cloud', aliases: ['구글 원', '구글원'] },
  { name: '네이버 MYBOX', category: 'cloud', aliases: ['마이박스', 'mybox'] },
  { name: '쿠팡 와우', category: 'shopping', price: 7890, aliases: ['쿠팡', '와우', 'coupang'] },
  { name: '네이버플러스 멤버십', category: 'shopping', aliases: ['네이버 멤버십', '네이버플러스'] },
];

/** 비교용: 소문자, 공백·기호 제거 ("디즈니 +" = "디즈니+") */
export function normalizeServiceName(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
}

/**
 * 입력한 글자로 추천 목록을 만든다. 이름·별칭이 그 글자로 시작하는 것을 먼저, 포함하는 것을 뒤에 둔다.
 * 빈 글자면 전체 목록.
 */
export function searchPopularServices(query: string, limit = 6): PopularService[] {
  const q = normalizeServiceName(query);
  if (!q) return POPULAR_SERVICES;

  const scored = POPULAR_SERVICES.map((service) => {
    const keys = [service.name, ...(service.aliases ?? [])].map(normalizeServiceName);
    const score = keys.some((k) => k.startsWith(q)) ? 2 : keys.some((k) => k.includes(q)) ? 1 : 0;
    return { service, score };
  }).filter((x) => x.score > 0);

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.service);
}
