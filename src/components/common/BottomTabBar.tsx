import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, typography } from '@/theme';

// expo-router 버전마다 탭 바 props 타입의 export 위치가 달라 Tabs 의 tabBar prop 에서 꺼내 쓴다
type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const ICON_SIZE = 24;

/**
 * 탭마다 색이 다른 2톤 아이콘 탭 바.
 * 선택된 탭은 아이콘 뒤에 그 탭 색의 연한 알약(tabBarActiveBackgroundColor)을 깔고,
 * 라벨을 그 탭 색(tabBarActiveTintColor)으로 굵게 표시한다. 색은 (tabs)/_layout.tsx 에서 탭마다 정한다.
 */
export function BottomTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = typeof options.title === 'string' ? options.title : route.name;
        const activeColor = options.tabBarActiveTintColor ?? colors.primary;
        const activeBackground = options.tabBarActiveBackgroundColor ?? colors.primarySoft;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={onPress}
            style={styles.tab}
          >
            <View style={[styles.iconPill, focused && { backgroundColor: activeBackground }]}>
              {options.tabBarIcon?.({ focused, color: activeColor, size: ICON_SIZE })}
            </View>
            <Text style={[styles.label, focused && [styles.labelFocused, { color: activeColor }]]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.white,
  },
  tab: {
    flex: 1,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconPill: {
    width: 48,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.meta,
    color: colors.textSecondary,
  },
  labelFocused: {
    fontFamily: fonts.bold,
  },
});
