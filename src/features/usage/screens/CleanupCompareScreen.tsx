import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CalendarSmallIcon from '@/assets/icons/calendar-small.svg';
import WarningIcon from '@/assets/icons/warning.svg';
import { BackHeader } from '@/components/common/BackHeader';
import { WalletCard } from '@/components/common/WalletCard';
import { Button } from '@/components/ui/Button';
import type { Subscription } from '@/features/subscription/types';
import { colors, fonts, radius, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

import { toCleanupActionDto, type CleanupSaveItemDto } from '../api/cleanupApi';
import type { UsageCheckDto } from '../api/usageApi';
import { CategoryChangeCard } from '../components/CategoryChangeCard';
import { DiffList } from '../components/DiffList';
import { NO_CLEANUP_OPTIONS } from '../types';
import type { CleanupAction } from '../utils/cleanupPlan';
import { compareCleanup } from '../utils/compareCleanup';

type CleanupCompareScreenProps = {
  /** 이용 중인 구독 (서버) */
  subscriptions: Subscription[];
  /** 사용량 체크 (서버). 변경 내역의 '안 씀'·'자주 씀' 표시에 쓴다 */
  checks: UsageCheckDto[];
  selection: Record<string, CleanupAction>;
  onBack: () => void;
  /** 정리 목록에 담기. 선택한 구독마다 정리 방법·정리 후 월 금액을 넘긴다 */
  onSave?: (items: CleanupSaveItemDto[]) => void;
  /** 저장 중이면 버튼을 막는다 */
  submitting?: boolean;
  /** 저장 실패 안내 (서버 detail) */
  saveError?: string;
  /** 담기를 마쳤으면 담은 개수. 하단에 완료 안내와 '홈으로'를 보여 준다 */
  savedCount?: number | null;
  /** 완료 후 정리 목록 보기 */
  onDone?: () => void;
  /** 다시 고르기 */
  onReselect?: () => void;
};

export function CleanupCompareScreen({
  subscriptions,
  checks,
  selection,
  onBack,
  onSave,
  submitting = false,
  saveError,
  savedCount = null,
  onDone,
  onReselect,
}: CleanupCompareScreenProps) {
  const { before, after, saving, rows, categories, notes } = useMemo(
    () => compareCleanup(subscriptions, checks, NO_CLEANUP_OPTIONS, selection),
    [subscriptions, checks, selection],
  );
  const keptRatio = before > 0 ? after / before : 1;

  // 선택한 구독만 보낸다. '그대로 두기'(KEEP)는 서버가 목록에서 뺀다
  const saveItems: CleanupSaveItemDto[] = rows
    .filter((row) => selection[row.subscription.id])
    .map((row) => {
      const action = toCleanupActionDto(selection[row.subscription.id]);
      return action === 'DOWNGRADE' || action === 'PARTY'
        ? { subscriptionId: row.subscription.id, action, newMonthlyAmount: row.newPrice }
        : { subscriptionId: row.subscription.id, action };
    });
  const cleanupCount = saveItems.filter((item) => item.action !== 'KEEP').length;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader title="정리 전후 비교" onBack={onBack} right={<Text style={styles.step}>3/3</Text>} />

      <ScrollView contentContainerStyle={styles.content}>
        <WalletCard style={styles.summary}>
          <View style={styles.totals}>
            <View style={styles.total}>
              <Text style={styles.beforeLabel}>지금 월 고정비</Text>
              <Text style={styles.beforeAmount}>{formatWon(before)}</Text>
            </View>
            <View style={styles.total}>
              <Text style={styles.afterLabel}>정리 후</Text>
              <Text style={styles.afterAmount}>{formatWon(after)}</Text>
            </View>
          </View>

          <View
            accessible
            accessibilityLabel={`유지 ${formatWon(after)}, 줄어드는 금액 ${formatWon(saving)}`}
            style={styles.keptBar}
          >
            {after > 0 ? <View style={[styles.kept, { flex: keptRatio }, saving === 0 && styles.barEnd]} /> : null}
            {saving > 0 ? <View style={[styles.saved, { flex: 1 - keptRatio }, after === 0 && styles.barStart]} /> : null}
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendKey, { backgroundColor: colors.white }]} />
              <Text style={styles.legendTextOnWallet}>{`유지 ${formatWon(after)}`}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendKey, { backgroundColor: colors.walletBarOver }]} />
              <Text style={styles.legendTextOnWallet}>{`줄어드는 금액 ${formatWon(saving)}`}</Text>
            </View>
          </View>

          <View style={styles.highlight}>
            <Text style={styles.highlightMonthly}>{`매달 −${formatWon(saving)}`}</Text>
            <Text style={styles.highlightYearly}>
              {'1년이면 '}
              <Text style={styles.highlightStrong}>{formatWon(saving * 12)}</Text>
            </Text>
          </View>
        </WalletCard>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>변경 내역</Text>
          <View style={styles.diffLegend}>
            <Text style={[styles.diffLegendText, { color: colors.danger }]}>− 해지</Text>
            <Text style={[styles.diffLegendText, { color: colors.diffChanged }]}>~ 변경</Text>
            <Text style={[styles.diffLegendText, { color: colors.textSubtle }]}>= 유지</Text>
          </View>
        </View>
        <DiffList rows={rows} />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>카테고리별 변화</Text>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendKey, { backgroundColor: colors.barBefore }]} />
              <Text style={styles.legendText}>지금</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendKey, { backgroundColor: colors.walletBottom }]} />
              <Text style={styles.legendText}>정리 후</Text>
            </View>
          </View>
        </View>
        <CategoryChangeCard categories={categories} />

        {notes.length > 0 ? (
          <View style={styles.notesCard}>
            <Text style={styles.notesTitle}>정리하면 함께 달라지는 것</Text>
            {notes.map((note) => (
              <View key={note.text} style={styles.note}>
                {note.kind === 'warning' ? (
                  <WarningIcon width={18} height={18} />
                ) : (
                  <CalendarSmallIcon width={18} height={18} />
                )}
                <Text style={styles.noteText}>{note.text}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <Text style={styles.notice}>
          해지와 요금제 변경은 각 서비스 앱이나 웹에서 직접 진행해야 해요. 정리 목록에 담아 두면 결제일 3일 전에 다시 알려
          드릴게요.
        </Text>
      </ScrollView>

      <View style={styles.bottomAction}>
        {savedCount !== null ? (
          <>
            <Text style={styles.savedText}>
              {savedCount > 0
                ? `정리 목록에 ${savedCount}개를 담았어요. 결제일 3일 전에 알려 드릴게요.`
                : '정리할 구독을 모두 그대로 두기로 했어요.'}
            </Text>
            <Button size="md" title="정리 목록 보기" onPress={onDone} />
          </>
        ) : (
          <>
            {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}
            <Button
              size="md"
              title={submitting ? '담는 중…' : cleanupCount > 0 ? `정리 목록에 담기 (${cleanupCount})` : '정리 목록에 담기'}
              disabled={submitting || saveItems.length === 0}
              onPress={() => onSave?.(saveItems)}
            />
            <Button
              size="md"
              variant="secondary"
              title="다시 고르기"
              disabled={submitting}
              onPress={onReselect}
              style={styles.secondaryButton}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  step: {
    ...typography.body13Medium,
    color: colors.textSubtle,
  },
  content: {
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  summary: {
    gap: spacing.lg,
  },
  totals: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  total: {
    flex: 1,
    gap: spacing.xs,
  },
  beforeLabel: {
    ...typography.body13,
    color: colors.onWallet,
  },
  beforeAmount: {
    ...typography.amount20Medium,
    textDecorationLine: 'line-through',
    color: colors.onWalletMuted,
    fontVariant: ['tabular-nums'],
  },
  afterLabel: {
    ...typography.body13,
    fontFamily: fonts.bold,
    color: colors.white,
  },
  afterAmount: {
    ...typography.amount26,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  keptBar: {
    height: 12,
    flexDirection: 'row',
    gap: 2,
  },
  kept: {
    borderTopLeftRadius: radius.pill,
    borderBottomLeftRadius: radius.pill,
    backgroundColor: colors.white,
  },
  saved: {
    borderTopRightRadius: radius.pill,
    borderBottomRightRadius: radius.pill,
    backgroundColor: colors.walletBarOver,
  },
  barEnd: {
    borderTopRightRadius: radius.pill,
    borderBottomRightRadius: radius.pill,
  },
  barStart: {
    borderTopLeftRadius: radius.pill,
    borderBottomLeftRadius: radius.pill,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendKey: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  legendText: {
    ...typography.caption12,
    color: colors.textOptionSub,
  },
  legendTextOnWallet: {
    ...typography.caption12,
    color: colors.onWallet,
  },
  highlight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.onWalletChip,
  },
  highlightMonthly: {
    ...typography.label14,
    color: colors.white,
  },
  highlightYearly: {
    ...typography.body14Regular,
    color: colors.white,
  },
  highlightStrong: {
    fontFamily: fonts.bold,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
  },
  sectionTitle: {
    ...typography.sectionTitleTight,
    color: colors.textTitle,
  },
  diffLegend: {
    flexDirection: 'row',
    gap: 10,
  },
  diffLegendText: {
    ...typography.caption12Medium,
  },
  notesCard: {
    gap: spacing.md,
    padding: 18,
    borderRadius: radius.xl + 4,
    backgroundColor: colors.white,
  },
  notesTitle: {
    ...typography.cardTitle,
    color: colors.textTitle,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  noteText: {
    ...typography.body13_5,
    flex: 1,
    color: colors.infoBody,
  },
  notice: {
    ...typography.noticeText,
    paddingHorizontal: spacing.xs,
    color: colors.textSubtle,
  },
  savedText: {
    ...typography.noticeText,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  errorText: {
    ...typography.noticeText,
    color: colors.danger,
    textAlign: 'center',
  },
  bottomAction: {
    gap: spacing.sm,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    backgroundColor: colors.white,
  },
  secondaryButton: {
    height: 46,
  },
});
