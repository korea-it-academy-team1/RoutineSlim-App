import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

import { usePushNotification } from '@/features/notification/hooks/usePushNotification';

SplashScreen.preventAutoHideAsync();

// [소셜 로그인 - 권기쁨] 웹에서 구글 로그인 팝업이 앱 주소로 돌아오면 결과를 넘기고 팝업을 닫는다.
// 돌아오는 주소(/)는 로그인 화면이 아니라서 모든 화면이 거치는 이곳에서 불러야 한다.
WebBrowser.maybeCompleteAuthSession();

export default function RootLayout() {

  // [결제 알림] 로그인 시 FCM 토큰 자동 등록
  usePushNotification();

  // Pretendard 를 다 불러온 뒤에 화면을 그린다. 그전에는 preventAutoHideAsync 로 스플래시가 떠 있고,
  // AnimatedSplashOverlay 도 이때 처음 마운트되므로 시스템 글꼴이 깜빡이지 않는다.
  // 불러오기에 실패하면(error) 시스템 글꼴로라도 진행한다.
  const [fontsLoaded, fontError] = useFonts({
    'Pretendard-Regular': require('@/assets/fonts/Pretendard-Regular.otf'),
    'Pretendard-Medium': require('@/assets/fonts/Pretendard-Medium.otf'),
    'Pretendard-SemiBold': require('@/assets/fonts/Pretendard-SemiBold.otf'),
    'Pretendard-Bold': require('@/assets/fonts/Pretendard-Bold.otf'),
  });
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={DefaultTheme}>
      <StatusBar style="dark" />
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }} />
    </ThemeProvider>
  );
}
