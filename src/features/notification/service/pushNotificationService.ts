import { Platform } from 'react-native';

// 로그인 시 Firebase FCM 토큰 발급
export async function getFcmToken(): Promise<string | null> {
  // Android에서만 실행
  if (Platform.OS !== 'android') {
    return null;
  }

  const Notifications = await import('expo-notifications');

  // Android 알림 채널 생성
  await Notifications.setNotificationChannelAsync('payment', {
    name: '결제 알림',
    importance: Notifications.AndroidImportance.HIGH,
  });

  // 현재 알림 권한 확인
  const { status: existingStatus } =
    await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  // 알림 권한이 없으면 사용자에게 권한 요청
  if (existingStatus !== 'granted') {
    const { status } =
      await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  // 사용자가 알림 권한을 거부한 경우
  if (finalStatus !== 'granted') {
    return null;
  }

  // Firebase FCM 토큰 발급
  const token = await Notifications.getDevicePushTokenAsync();

  return token.data;
}

// 로그아웃 시 현재 기기의 FCM 토큰 조회
export async function getFcmTokenForLogout(): Promise<string | null> {
  // Android에서만 실행
  if (Platform.OS !== 'android') {
    return null;
  }

  const Notifications = await import('expo-notifications');

  // 알림 권한 요청 없이 현재 기기의 FCM 토큰 조회
  const token = await Notifications.getDevicePushTokenAsync();

  return token.data;
}