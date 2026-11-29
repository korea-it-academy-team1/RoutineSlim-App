import { Fragment } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ChevronLeft from '@/assets/icons/chevron-left-small.svg';
import ChevronRight from '@/assets/icons/chevron-right-small.svg';
import { BackHeader } from '@/components/common/BackHeader';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { CATEGORY_META, categoryFromId } from '@/features/subscription/categories';
import { colors, radius, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

import type { CanceledSubscriptionDto, SavingsReportDto } from '../api/reportApi';

type SavingsReportScreenProps = {
  /** 보고 있는 달 'YYYY-MM' */
  month: string;
  /** 이번 달 'YYYY-MM' (다음 달 버튼을 막는 기준) */
  thisMonth: string;
  /** 불러오는 중이면 null */
  report: SavingsReportDto | null;
  loadError?: string;
  onRetry?: () => void;
  onChangeMonth: (delta: number) => void;
  onBack: () => void;
  /** 해지한 구독이 하나도 없을 때 '사용량 점검하러 가기' */
  onGoUsage?: () => void;
};

/** 'YYYY-MM' → '2026년 11월' */
function formatMonth(month: string) {
  return `${month.slice(0, 4)}년 ${Number(month.slice(5, 7))}월`;
}

/** 'YYYY-MM-DDTHH:mm:ss' → '11.03' */
function formatCanceledDay(dateTime: string) {
  return `${dateTime.slice(5, 7)}.${dateTime.slice(8, 10)}`;
}

/** 마이 > 해지 절약 리포트. Figma 시안이 없어 마이 카드·정리 전후 비교 화면 톤을 따른다 */
export function SavingsReportScreen({
  month,
  thisMonth,
  report,
  loadError,
  onRetry,
  onChangeMonth,
  onBack,
  onGoUsage,
}: SavingsReportScreenProps) {
  // 처음 해지한 달 이전, 이번 달 이후로는 넘기지 않는다
  const canPrev = report?.firstMonth != null && month > report.firstMonth;
  const canNext = month < thisMonth;

  const renderBody = () => {
    if (loadError) {
      return (
        <EmptyState
          title="리포트를 불러오지 못했어요"
          description={loadError}
          actionLabel="다시 시도"
          onPressAction={onRetry}
        />
      );
    }
    if (report === null) return <ActivityIndicator style={styles.loading} color={colors.primary} />;
    if (report.firstMonth === null) {
      return (
        <EmptyState
          title="아직 정리한 구독이 없어요"
          description="사용량 점검으로 잘 안 쓰는 구독을 찾아 정리해 보세요. 해지한 구독의 절약 금액이 여기에 쌓여요."
          actionLabel="사용량 점검하러 가기"
          onPressAction={onGoUsage}
        />
      );
    }

    return (
      <>
        <View style={styles.hero}>
          <View style={[styles.circle, styles.circleSmall]} />
          <View style={[styles.circle, styles.circleLarge]} />
          <Text style={styles.heroLabel}>{`${Number(month.slice(5, 7))}월 해지 절약`}</Text>
          <Text style={styles.heroAmount}>{`${formatWon(report.monthSavedAmount)} 감량`}</Text>
          <Text style={styles.heroLabel}>{`정리한 구독 ${report.monthCanceledCount}개`}</Text>
        </View>

        <View style={styles.summaryRow}>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>지금까지 아낀 돈</Text>
            <Text style={styles.summaryValue}>{formatWon(report.totalSavedAmount)}</Text>
          </Card>
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>1년이면</Text>
            <Text style={[styles.summaryValue, styles.positive]}>{formatWon(report.yearlyProjectedAmount)}</Text>
          </Card>
        </View>

        <FixedCostChange before={report.beforeMonthlyTotal} after={report.afterMonthlyTotal} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>해지한 구독</Text>
          {report.canceledSubscriptions.length === 0 ? (
            <Card>
              <EmptyState title={`${formatMonth(month)}에 정리한 구독이 없어요`} />
            </Card>
          ) : (
            <Card style={styles.listCard}>
              {report.canceledSubscriptions.map((item, index) => (
                <Fragment key={item.subscriptionId}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <CanceledRow item={item} />
                </Fragment>
              ))}
            </Card>
          )}
        </View>

        <Text style={styles.note}>
          아낀 돈은 해지한 구독의 월 환산 금액에 해지한 달부터 지난 개월 수를 곱해 계산해요. 무료 체험 중에
          해지한 구독은 포함하지 않아요.
        </Text>
      </>
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader title="해지 절약 리포트" onBack={onBack} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.monthSelector}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="이전 달"
            accessibilityState={{ disabled: !canPrev }}
            disabled={!canPrev}
            hitSlop={10}
            onPress={() => onChangeMonth(-1)}
            style={!canPrev && styles.navDisabled}
          >
            <ChevronLeft width={18} height={18} />
          </Pressable>
          <Text style={styles.monthTitle}>{formatMonth(month)}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="다음 달"
            accessibilityState={{ disabled: !canNext }}
            disabled={!canNext}
            hitSlop={10}
            onPress={() => onChangeMonth(1)}
            style={!canNext && styles.navDisabled}
          >
            <ChevronRight width={18} height={18} />
          </Pressable>
        </View>

        {renderBody()}
      </ScrollView>
    </SafeAreaView>
  );
}

/** 이 달 해지 전 → 후 월 고정비 막대 */
function FixedCostChange({ before, after }: { before: number; after: number }) {
  const max = Math.max(before, 1);
  const saved = before - after;

  return (
    <Card style={styles.changeCard}>
      <View style={styles.changeHeader}>
        <Text style={styles.sectionTitle}>월 고정비 변화</Text>
        {saved > 0 ? <Text style={styles.changeSaved}>{`−${formatWon(saved)}`}</Text> : null}
      </View>

      <View style={styles.barRow}>
        <Text style={styles.barLabel}>해지 전</Text>
        <View style={styles.barTrack}>
          <View style={[styles.bar, styles.barBefore, { width: `${(before / max) * 100}%` }]} />
        </View>
        <Text style={styles.barAmount}>{formatWon(before)}</Text>
      </View>
      <View style={styles.barRow}>
        <Text style={styles.barLabel}>지금</Text>
        <View style={styles.barTrack}>
          <View style={[styles.bar, styles.barAfter, { width: `${(after / max) * 100}%` }]} />
        </View>
        <Text style={styles.barAmount}>{formatWon(after)}</Text>
      </View>
    </Card>
  );
}

function CanceledRow({ item }: { item: CanceledSubscriptionDto }) {
  const category = categoryFromId(item.categoryId);

  return (
    <View style={styles.row}>
      <View style={styles.rowTexts}>
        <View style={styles.rowMeta}>
          {category ? <Badge label={CATEGORY_META[category].label} tone="neutral" /> : null}
          <Text style={styles.rowDate}>{`${formatCanceledDay(item.canceledAt)} 해지`}</Text>
        </View>
        <Text style={styles.rowName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.rowMonthly}>{`월 ${formatWon(item.monthlyAmount)}`}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.rowSavedLabel}>지금까지</Text>
        <Text style={styles.rowSaved}>{formatWon(item.savedSoFar)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  content: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  loading: {
    paddingVertical: spacing.xxl,
  },
  monthSelector: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
  },
  monthTitle: {
    ...typography.sectionTitle,
    color: colors.textTitle,
  },
  navDisabled: {
    opacity: 0.3,
  },

  hero: {
    overflow: 'hidden',
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    borderRadius: radius.xl + 4,
    backgroundColor: colors.primary,
  },
  circle: {
    position: 'absolute',
    borderRadius: radius.pill,
    backgroundColor: colors.dividerOnPrimary,
  },
  circleSmall: {
    width: 90,
    height: 90,
    top: -30,
    right: 40,
  },
  circleLarge: {
    width: 140,
    height: 140,
    bottom: -70,
    right: -40,
  },
  heroLabel: {
    ...typography.body13,
    color: colors.reportOnPrimary,
  },
  heroAmount: {
    ...typography.amountMd,
    color: colors.white,
  },

  summaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  summaryCard: {
    flex: 1,
    gap: spacing.xs,
  },
  summaryLabel: {
    ...typography.caption12,
    color: colors.textMuted,
  },
  summaryValue: {
    ...typography.savingsTotal,
    color: colors.textTitle,
  },
  positive: {
    color: colors.positive,
  },

  section: {
    gap: 10,
  },
  sectionTitle: {
    ...typography.cardTitle,
    color: colors.textTitle,
  },

  changeCard: {
    gap: spacing.md,
  },
  changeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  changeSaved: {
    ...typography.label14,
    color: colors.positive,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barLabel: {
    ...typography.caption12,
    width: 40,
    color: colors.textSecondary,
  },
  barTrack: {
    flex: 1,
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.barNone,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: radius.pill,
  },
  barBefore: {
    backgroundColor: colors.barBefore,
  },
  barAfter: {
    backgroundColor: colors.primary,
  },
  barAmount: {
    ...typography.caption12Bold,
    minWidth: 72,
    textAlign: 'right',
    color: colors.textPrimary,
  },

  listCard: {
    gap: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  rowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowDate: {
    ...typography.caption12,
    color: colors.textMuted,
  },
  rowName: {
    ...typography.listTitleLg,
    color: colors.textPrimary,
  },
  rowMonthly: {
    ...typography.caption12,
    color: colors.textSecondary,
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  rowSavedLabel: {
    ...typography.meta,
    color: colors.textMuted,
  },
  rowSaved: {
    ...typography.listAmount,
    color: colors.positive,
  },

  note: {
    ...typography.note,
    color: colors.textMuted,
  },
});
