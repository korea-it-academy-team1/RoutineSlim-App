/*
 * ============================================================================
 * [로그인 구현 5/9] 로그인이 필요한 API 를 부를 때 쓰는 함수
 * ============================================================================
 * 앞으로 구독 목록, 내 정보처럼 로그인해야 쓸 수 있는 API 는 request() 대신 이 함수로 부른다.
 * 로그인한 회원 정보를 자동으로 붙여 준다.
 *
 * [로그인 - 이대수] 3번 JWT 방식으로 동작한다.
 * 함수 이름·사용법이 같아서, 이 함수를 쓰는 화면들은 고칠 것이 없다.
 *
 * 사용 예
 *   const me = await authorizedRequest<Me>('/api/v1/users/me');
 *   await authorizedRequest('/api/v1/subscriptions', { method: 'POST', body: {...} });
 *
 * [JWT 로그인 - 이대수] JWT 방식 흐름
 *   1) const { accessToken, refreshAccessToken } = useAuthStore.getState();
 *   2) request<T>(path, { ...options, token: accessToken ?? undefined }) 를 try 로 부른다
 *   3) 오류가 ApiError 이고 status === 401 이 "아니면" 그대로 throw
 *   4) 401 이면 (= access token 만료. 30분마다 생긴다)
 *        const newToken = await refreshAccessToken();
 *        - null 이면 다시 로그인해야 함 → 원래 오류를 throw
 *          (스토어가 이미 signedOut 이 됐으니 화면에서 로그인 화면으로 보내면 된다)
 *        - 새 토큰이면 같은 요청을 새 토큰으로 "한 번만" 다시 보내고 그 결과를 돌려준다
 *          (또 401 이 나도 다시 재발급하지 않는다 → 무한 반복 방지)
 *
 * 확인 방법
 *   서버의 access token 수명(application.yml jwt.access-token-validity)을 잠깐 1m 로 바꾸고,
 *   로그인 → 1분 뒤 /api/v1/users/me 호출 → 서버 로그에 /auth/refresh 가 한 번 찍히고 성공하는지
 */
import { ApiError, request } from '@/api/client';
import { useAuthStore } from './authStore';

type AuthorizedRequestOptions = Omit<NonNullable<Parameters<typeof request>[1]>, 'token'>;

export async function authorizedRequest<T>(path: string, options: AuthorizedRequestOptions = {}): Promise<T> {
  // [새로고침 로그인 유지 - 권기쁨] 웹에서 /home 이 아닌 화면(예: /my/contact)에서 새로고침하면
  // index.tsx 를 거치지 않아 저장된 로그인을 아직 안 읽은 상태(unknown)다. 그러면 토큰 없이 가서 401 이 나므로
  // 먼저 읽는다. restore() 는 이미 확인했으면 아무것도 안 해서 여러 번 불러도 괜찮다.
  if (useAuthStore.getState().status === 'unknown') {
    await useAuthStore.getState().restore();
  }

  const { accessToken, refreshAccessToken } = useAuthStore.getState();

  try {
    return await request<T>(path, { ...options, token: accessToken ?? undefined });
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error;
    }

    const newToken = await refreshAccessToken();
    if (!newToken) {
      throw error;
    }

    // 새 토큰으로 한 번만 다시 보낸다 (또 401 이어도 재발급하지 않는다)
    return request<T>(path, { ...options, token: newToken });
  }
}
