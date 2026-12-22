/*
 * [소셜 로그인 - 권기쁨] 앱(APK) 소셜 로그인 중계 페이지가 앱을 다시 열 때 들어오는 주소 (routineslim://oauth-return)
 *
 * 로그인 값은 bridgeLogin.ts 가 브라우저 결과에서 직접 꺼내 쓴다.
 * 라우터도 같은 주소를 받아 이 화면을 열기 때문에, "없는 화면" 대신 이 화면을 잠깐 보여 주고 바로 이전 화면으로 돌아간다.
 */
import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function OAuthReturnScreen() {
  useEffect(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/login');
  }, []);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator />
    </View>
  );
}
