import { useEffect, useRef, useState, type ComponentType } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import ChevronDownSmall from '@/assets/icons/chevron-down-small.svg';
import GlobeIcon from '@/assets/icons/globe.svg';
import { Button } from '@/components/ui/Button';
import { colors, radius, spacing, typography } from '@/theme';

import {
  CollectIllustration,
  CompareIllustration,
  ILLUSTRATION_HEIGHT,
  ILLUSTRATION_WIDTH,
  ReminderIllustration,
  ScanIllustration,
} from '../components/OnboardingIllustrations';

type OnboardingPage = {
  key: string;
  Illustration: ComponentType;
  title: string;
  description: string;
};

const PAGES: OnboardingPage[] = [
  {
    key: 'collect',
    Illustration: CollectIllustration,
    title: '흩어진 구독,\n한곳에 모아요',
    description: '넷플릭스부터 클라우드까지\n매달 나가는 구독을 한눈에 확인해요',
  },
  {
    key: 'scan',
    Illustration: ScanIllustration,
    title: '찍어서 올리면\n자동으로 등록돼요',
    description: '영수증이나 결제 캡처를 올리면\n서비스명, 금액, 결제일을 읽어드려요',
  },
  {
    key: 'reminder',
    Illustration: ReminderIllustration,
    title: '결제일, 놓치지\n않게 알려드려요',
    description: '갱신일을 캘린더로 한눈에 보고\n결제 전에 미리 알림을 받아요',
  },
  {
    key: 'compare',
    Illustration: CompareIllustration,
    title: '계속할까, 끊을까?\n비교하면 답이 보여요',
    description: '해지하면 얼마나 아끼는지 확인하고\n군살 없는 구독 루틴을 만들어요',
  },
];

/** 페이지에서 일러스트 아래 제목·설명이 차지하는 높이 (여백 + 제목 2줄 + 설명 2줄) */
const TEXT_BLOCK_HEIGHT =
  spacing.sm + spacing.xl + (typography.onboardingTitle.lineHeight ?? 34) * 2 + spacing.md + (typography.onboardingBody.lineHeight ?? 24) * 2;

type OnboardingScreenProps = {
  /** 처음 보여줄 페이지 (0부터) */
  initialPage?: number;
  /** 건너뛰기 / 시작하기 */
  onFinish: () => void;
  /** 언어 선택. 넘기지 않으면 언어 버튼을 그리지 않는다 (기능이 생기기 전까지 눌러도 아무 일 없는 버튼을 두지 않는다) */
  onPressLanguage?: () => void;
};

export function OnboardingScreen({ initialPage = 0, onFinish, onPressLanguage }: OnboardingScreenProps) {
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState(() => Math.min(Math.max(initialPage, 0), PAGES.length - 1));
  const [pagerHeight, setPagerHeight] = useState(0);

  // 시작 페이지로 이동 (화면 폭이 바뀌어도 현재 페이지 유지)
  useEffect(() => {
    scrollRef.current?.scrollTo({ x: page * width, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width]);
  const isLast = page === PAGES.length - 1;

  // 390×380 시안보다 좁거나 낮은 화면에서는 일러스트를 비율대로 줄인다 (가로·세로 중 더 빠듯한 쪽 기준)
  const heightScale = pagerHeight > 0 ? (pagerHeight - TEXT_BLOCK_HEIGHT) / ILLUSTRATION_HEIGHT : 1;
  const scale = Math.max(0.5, Math.min(1, width / ILLUSTRATION_WIDTH, heightScale));

  const handlePagerLayout = (e: LayoutChangeEvent) => setPagerHeight(e.nativeEvent.layout.height);

  // 스와이프가 완전히 멈춘 뒤에만 현재 페이지를 정한다 (손을 뗀 순간의 위치는 중간값일 수 있다)
  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const goNext = () => {
    if (isLast) {
      onFinish();
      return;
    }
    scrollRef.current?.scrollTo({ x: (page + 1) * width, animated: !reduceMotion });
    setPage(page + 1);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        {onPressLanguage ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="언어 선택, 현재 한국어"
            onPress={onPressLanguage}
            style={({ pressed }) => [styles.language, pressed && styles.languagePressed]}
          >
            <GlobeIcon width={16} height={16} />
            <Text style={styles.languageText}>KO</Text>
            <ChevronDownSmall width={10} height={6} />
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" onPress={onFinish} style={styles.skip}>
          <Text style={styles.skipText}>건너뛰기</Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        onLayout={handlePagerLayout}
        style={styles.pager}
      >
        {PAGES.map(({ key, Illustration, title, description }) => (
          <View key={key} style={[styles.page, { width }]}>
            {/* 장식 일러스트 — 스크린리더는 건너뛰고 제목·설명만 읽는다 */}
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={{ width: ILLUSTRATION_WIDTH * scale, height: ILLUSTRATION_HEIGHT * scale }}
            >
              <View
                style={{
                  transform: [
                    { translateX: (-ILLUSTRATION_WIDTH * (1 - scale)) / 2 },
                    { translateY: (-ILLUSTRATION_HEIGHT * (1 - scale)) / 2 },
                    { scale },
                  ],
                }}
              >
                <Illustration />
              </View>
            </View>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            <Text style={styles.description}>{description}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={`${PAGES.length}페이지 중 ${page + 1}페이지`}
          style={styles.dots}
        >
          {PAGES.map(({ key }, index) => (
            <View key={key} style={[styles.dot, index === page && styles.dotActive]} />
          ))}
        </View>
        <Button title={isLast ? '시작하기' : '계속'} onPress={goNext} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.xl,
    paddingRight: spacing.lg,
  },
  language: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: spacing.md,
    paddingRight: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
  },
  languagePressed: {
    backgroundColor: colors.surfaceButton,
  },
  languageText: {
    ...typography.label,
    color: colors.textPrimary,
  },
  skip: {
    minHeight: 44,
    marginLeft: 'auto',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  skipText: {
    ...typography.lead,
    color: colors.textSecondary,
  },
  pager: {
    flex: 1,
  },
  page: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  title: {
    ...typography.onboardingTitle,
    marginTop: spacing.xl,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  description: {
    ...typography.onboardingBody,
    marginTop: spacing.md,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  footer: {
    gap: 32,
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.pageDotInactive,
  },
  dotActive: {
    width: 20,
    backgroundColor: colors.primary,
  },
});
