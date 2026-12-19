import { ApiError } from '@/api/client';
import { getFcmTokenForLogout } from './pushNotificationService';

// 로그아웃 시 FCM 알림 수신 해제
export async function disablePushNotificationOnLogout(): Promise<void> {
  try {
    // 현재 기기의 FCM 토큰 조회
    const fcmToken = await getFcmTokenForLogout();

    if (!fcmToken) {
      return;
    }

    // 순환 참조 방지를 위한 동적 import
    const { useAuthStore } =
      await import('@/features/auth/authStore');

    const { unregisterDevice } =
      await import('../api/deviceApi');

    // 현재 로그인 사용자의 JWT 조회
    const { accessToken } = useAuthStore.getState();

    if (!accessToken) {
      return;
    }

    try {
      // 백엔드에 알림 수신 해제 요청
      await unregisterDevice(fcmToken, accessToken);
    } catch (error) {
      // JWT 만료 시 재발급 후 다시 요청
      if (error instanceof ApiError && error.status === 401) {
        const newAccessToken =
          await useAuthStore.getState().refreshAccessToken();

        if (!newAccessToken) {
          throw error;
        }

        await unregisterDevice(fcmToken, newAccessToken);
      } else {
        throw error;
      }
    }

    console.log('FCM 알림 수신 해제 완료');
  } catch (error) {
    // 알림 수신 해제에 실패해도 로그아웃은 진행
    console.warn('FCM 알림 수신 해제 실패', error);
  }
}