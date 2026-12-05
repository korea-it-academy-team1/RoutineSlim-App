import { Tabs } from 'expo-router';
import type { FC } from 'react';
import type { SvgProps } from 'react-native-svg';

import CalendarIcon from '@/assets/icons/tabs/calendar-color.svg';
import CommunityIcon from '@/assets/icons/tabs/community-color.svg';
import MyIcon from '@/assets/icons/tabs/my-color.svg';
import StatsIcon from '@/assets/icons/tabs/stats-color.svg';
import SubscriptionsIcon from '@/assets/icons/tabs/subscriptions-color.svg';
import { BottomTabBar } from '@/components/common/BottomTabBar';
import { colors } from '@/theme';

// 탭 아이콘은 색이 SVG 안에 정해진 2톤 아이콘이라 color 인자를 쓰지 않는다
const tabIcon = (Icon: FC<SvgProps>) =>
  function TabIcon({ size }: { size: number }) {
    return <Icon width={size} height={size} />;
  };

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <BottomTabBar {...props} />}>
      <Tabs.Screen
        name="home"
        options={{
          title: '구독 목록',
          tabBarIcon: tabIcon(SubscriptionsIcon),
          tabBarActiveTintColor: colors.tabSubscriptions,
          tabBarActiveBackgroundColor: colors.tabSubscriptionsTint,
        }}
      />
      <Tabs.Screen
        name="calendar"
        options={{
          title: '캘린더',
          tabBarIcon: tabIcon(CalendarIcon),
          tabBarActiveTintColor: colors.tabCalendar,
          tabBarActiveBackgroundColor: colors.tabCalendarTint,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: '통계',
          tabBarIcon: tabIcon(StatsIcon),
          tabBarActiveTintColor: colors.tabStats,
          tabBarActiveBackgroundColor: colors.tabStatsTint,
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: '커뮤니티',
          tabBarIcon: tabIcon(CommunityIcon),
          tabBarActiveTintColor: colors.tabCommunity,
          tabBarActiveBackgroundColor: colors.tabCommunityTint,
        }}
      />
      <Tabs.Screen
        name="my"
        options={{
          title: '마이',
          tabBarIcon: tabIcon(MyIcon),
          tabBarActiveTintColor: colors.tabMy,
          tabBarActiveBackgroundColor: colors.tabMyTint,
        }}
      />
    </Tabs>
  );
}
