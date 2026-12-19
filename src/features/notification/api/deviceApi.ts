import { request } from '@/api/client';
import { authorizedRequest } from '@/features/auth/authorizedRequest';

// FCM 토큰 등록 요청 데이터
export type DeviceTokenRequest = {
  fcmToken: string;
  notificationEnabled: boolean;
};

// FCM 토큰 등록 및 알림 수신 여부 변경
export function registerDevice(
  body: DeviceTokenRequest,
): Promise<void> {
  return authorizedRequest<void>('/device/token', {
    method: 'POST',
    body,
  });
}

// 로그아웃 시 FCM 알림 수신 해제
export function unregisterDevice(
  fcmToken: string,
  accessToken: string,
): Promise<void> {
  return request<void>('/device/token', {
    method: 'POST',
    token: accessToken,
    body: {
      fcmToken,
      notificationEnabled: false,
    },
  });
}