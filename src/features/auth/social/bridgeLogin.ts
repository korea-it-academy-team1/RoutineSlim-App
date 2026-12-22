/*
 * [소셜 로그인 - 권기쁨] 앱(APK)용 소셜 로그인: https 중계 페이지를 거쳐 앱으로 돌아온다
 *
 * 왜 필요한가
 *   앱은 로그인 후 돌아올 주소가 routineslim:// (앱 전용 주소)인데,
 *   카카오·네이버는 리다이렉트 주소로 http(s) 만 등록할 수 있고,
 *   구글도 안드로이드 Client ID 의 앱 전용 주소 방식은 새 프로젝트에서 막혀 있다.
 *
 * 흐름
 *   1) 각 서비스 로그인 창을 브라우저로 연다. 돌아올 주소(redirect_uri)는 https 중계 페이지
 *   2) 중계 페이지(public/oauth-bridge.html)가 받은 code·state·token 을 그대로 routineslim://oauth-return 으로 넘긴다
 *   3) 앱이 그 주소를 받으면 브라우저가 닫히고, 여기서 값을 꺼내 state 를 확인한다
 *
 * 웹(브라우저)은 이 파일을 쓰지 않고 기존 팝업 방식 그대로다.
 * 각 콘솔(카카오·네이버·구글 웹 클라이언트)에 BRIDGE_REDIRECT_URI 를 리다이렉트 주소로 등록해야 한다.
 */
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

/** 각 서비스 콘솔에 등록하는 https 중계 주소 */
export const BRIDGE_REDIRECT_URI =
  process.env.EXPO_PUBLIC_OAUTH_BRIDGE_URL || 'https://routineslim-app.vercel.app/oauth-bridge';

export type BridgeResult =
  | { type: 'success'; params: Record<string, string> }
  | { type: 'cancel' }
  | { type: 'error'; message: string };

/** 돌아온 주소의 ?쿼리 와 #프래그먼트(구글 토큰) 를 한데 모은다 */
function readParams(url: string) {
  const params: Record<string, string> = {};
  const [beforeHash, hash = ''] = url.split('#');
  const query = beforeHash.includes('?') ? beforeHash.slice(beforeHash.indexOf('?') + 1) : '';
  for (const part of [query, hash]) {
    new URLSearchParams(part).forEach((value, key) => {
      params[key] = value;
    });
  }
  return params;
}

/**
 * 로그인 창을 열고 결과를 기다린다.
 * @param authorizationEndpoint 각 서비스 로그인 주소
 * @param params client_id, response_type 등 (redirect_uri 와 state 는 여기서 넣는다)
 */
export async function startBridgeLogin(
  authorizationEndpoint: string,
  params: Record<string, string>,
): Promise<BridgeResult> {
  const state = Crypto.randomUUID();
  const query = new URLSearchParams({ ...params, redirect_uri: BRIDGE_REDIRECT_URI, state });
  const returnUrl = Linking.createURL('oauth-return');

  const result = await WebBrowser.openAuthSessionAsync(`${authorizationEndpoint}?${query}`, returnUrl);
  if (result.type !== 'success') return { type: 'cancel' };

  const received = readParams(result.url);
  if (received.error) return { type: 'error', message: received.error_description || received.error };
  // 다른 요청의 응답이 끼어들지 않았는지 확인
  if (received.state !== state) return { type: 'error', message: 'state mismatch' };
  return { type: 'success', params: received };
}
