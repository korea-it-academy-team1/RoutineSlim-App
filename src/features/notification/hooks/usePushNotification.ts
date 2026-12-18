import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useAuthStore } from '@/features/auth/authStore';
import { registerDevice } from '../api/deviceApi';
import { getFcmToken } from '../service/pushNotificationService';

// 로그인 상태에 따른 FCM 토큰 자동 등록
export function usePushNotification() {
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    // Android에서만 실행
    if (Platform.OS !== 'android') {
      return;
    }

    // 로그인 상태에서만 실행
    if (status !== 'signedIn') {
      return;
    }

    let cancelled = false;

    const registerPushNotification = async () => {
      try {
        // Firebase FCM 토큰 발급
        const fcmToken = await getFcmToken();

        // 토큰이 없거나 로그인 상태가 변경된 경우 중단
        if (
          !fcmToken ||
          cancelled ||
          useAuthStore.getState().status !== 'signedIn'
        ) {
          return;
        }

        // 백엔드에 FCM 토큰 등록
        await registerDevice({
          fcmToken,
          notificationEnabled: true,
        });

        console.log('FCM 토큰 등록 완료');
      } catch (error) {
        console.warn('FCM 토큰 등록 실패', error);
      }
    };

    void registerPushNotification();

    return () => {
      cancelled = true;
    };
  }, [status]);
}