/** 서버 시각 'YYYY-MM-DDTHH:mm:ss' → '2026.11.21' (한국 시간 그대로라 날짜 부분만 쓴다) */
export function formatNoticeDate(dateTime: string) {
  return dateTime.slice(0, 10).replace(/-/g, '.');
}
