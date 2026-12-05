import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ChevronLeft from '@/assets/icons/chevron-left-muted.svg';
import ChevronRight from '@/assets/icons/chevron-right-muted.svg';
import { Card } from '@/components/common/Card';
import { colors, fonts, radius, spacing, typography } from '@/theme';
import { parseDateKey, type DateKey } from '@/utils/date';

import { buildMonthGrid, type CalendarDay } from '../utils/buildMonthGrid';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
/** 한 칸에 그리는 결제 점 최대 개수 */
const MAX_DOTS = 3;

type MonthCalendarProps = {
  year: number;
  month: number;
  today: DateKey;
  selectedDate?: DateKey | null;
  /** 날짜별 결제 서비스 대표색 (점 색). 건수는 배열 길이 */
  renewalColors: Map<DateKey, string[]>;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onPressDay?: (date: DateKey) => void;
};

export function MonthCalendar({
  year,
  month,
  today,
  selectedDate,
  renewalColors,
  onPrevMonth,
  onNextMonth,
  onPressDay,
}: MonthCalendarProps) {
  const weeks = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const todayParts = parseDateKey(today);
  const isCurrentMonth = todayParts.year === year && todayParts.month === month;

  return (
    <Card style={styles.card}>
      <View style={styles.monthSelector}>
        <Pressable accessibilityRole="button" accessibilityLabel="이전 달" onPress={onPrevMonth} style={styles.monthButton}>
          <ChevronLeft width={20} height={20} />
        </Pressable>
        <Text style={styles.monthTitle}>{`${year}년 ${month}월`}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="다음 달" onPress={onNextMonth} style={styles.monthButton}>
          <ChevronRight width={20} height={20} />
        </Pressable>
      </View>

      <View style={styles.row}>
        {WEEKDAYS.map((label, index) => (
          <Text key={label} style={[styles.weekday, index === 0 && styles.sunday]}>
            {label}
          </Text>
        ))}
      </View>

      <View style={styles.weeks}>
        {weeks.map((week) => (
          <View key={week[0].key} style={styles.row}>
            {week.map((day) => (
              <DayCell
                key={day.key}
                day={day}
                isToday={day.key === today}
                isSelected={day.key === selectedDate}
                renewalColors={day.inMonth ? (renewalColors.get(day.key) ?? NO_COLORS) : NO_COLORS}
                onPress={onPressDay}
              />
            ))}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={styles.legendDot} />
          <Text style={styles.legendText}>서비스별 결제일</Text>
        </View>
        {isCurrentMonth ? (
          <View style={styles.legendItem}>
            <View style={styles.legendToday} />
            <Text style={styles.legendText}>{`오늘 ${todayParts.day}일`}</Text>
          </View>
        ) : null}
      </View>
    </Card>
  );
}

type DayCellProps = {
  day: CalendarDay;
  isToday: boolean;
  isSelected: boolean;
  renewalColors: string[];
  onPress?: (date: DateKey) => void;
};

const NO_COLORS: string[] = [];

function DayCell({ day, isToday, isSelected, renewalColors, onPress }: DayCellProps) {
  const renewalCount = renewalColors.length;
  const dots = renewalColors.slice(0, MAX_DOTS);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${day.day}일${renewalCount > 0 ? `, 결제 ${renewalCount}건` : ''}`}
      accessibilityState={{ selected: isSelected }}
      disabled={!onPress || !day.inMonth}
      onPress={() => onPress?.(day.key)}
      style={styles.day}
    >
      <View style={[styles.date, isToday && styles.dateToday, isSelected && styles.dateSelected]}>
        <Text
          style={[
            styles.dateText,
            day.weekday === 0 && styles.sunday,
            !day.inMonth && styles.dateOutside,
            isToday && styles.dateTextToday,
            isSelected && styles.dateTextSelected,
          ]}
        >
          {day.day}
        </Text>
      </View>
      <View style={styles.dots}>
        {dots.map((color, index) => (
          <View key={`${color}-${index}`} style={[styles.dot, { backgroundColor: color }]} />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: 14,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -spacing.sm,
  },
  // 화살표 터치 영역 44
  monthButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  monthTitle: {
    ...typography.monthTitle,
    color: colors.textTitle,
    fontVariant: ['tabular-nums'],
  },
  row: {
    flexDirection: 'row',
  },
  weekday: {
    ...typography.meta,
    flex: 1,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  sunday: {
    color: colors.sunday,
  },
  weeks: {
    gap: spacing.xs,
  },
  day: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    gap: 2,
  },
  date: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 오늘: 짙은 테두리 원 / 고른 날: 연보라 배경 (보라는 선택에만)
  dateToday: {
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  dateText: {
    ...typography.day,
    fontSize: 15,
    fontFamily: fonts.medium,
    color: colors.textTitle,
    fontVariant: ['tabular-nums'],
  },
  dateOutside: {
    color: colors.textDisabled,
  },
  dateTextToday: {
    fontFamily: fonts.bold,
  },
  dateSelected: {
    backgroundColor: colors.primarySoft,
  },
  dateTextSelected: {
    fontFamily: fonts.bold,
    color: colors.primaryStrong,
  },
  dots: {
    height: 5,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 2,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    marginTop: 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textSecondary,
  },
  legendToday: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  legendText: {
    ...typography.meta,
    color: colors.textSecondary,
  },
});
