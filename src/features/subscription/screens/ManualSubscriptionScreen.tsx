import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CalendarDaysIcon from '@/assets/icons/calendar-days-muted.svg';
import InfoIcon from '@/assets/icons/info-primary.svg';
import { BackHeader } from '@/components/common/BackHeader';
import { OptionSheet } from '@/components/common/OptionSheet';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FormField, FormInput, FormSelect, formStyles } from '@/components/ui/FormField';
import { colors, radius, spacing, typography } from '@/theme';
import { parseDateKey, type DateKey } from '@/utils/date';
import { formatWon } from '@/utils/format';

import { CATEGORY_META, CATEGORY_ORDER } from '../categories';
import { BudgetImpactNotice } from '../components/BudgetImpactNotice';
import { DatePickerSheet } from '../components/DatePickerSheet';
import { ServiceNameField } from '../components/ServiceNameField';
import type { Subscription, SubscriptionCategory } from '../types';
import {
  CYCLE_OPTIONS,
  digitsOnly,
  formatDateInput,
  parseDateInput,
  type BillingCycle,
} from '../utils/billingForm';

export type SubscriptionDraft = {
  name: string;
  category: SubscriptionCategory;
  price: number;
  cycle: BillingCycle;
  startDate: DateKey;
  memo?: string;
  /** [중복 구독 안내 - 권기쁨] '기존 구독 업데이트'를 고르면 그 구독 id */
  existingId?: string;
};

type DuplicateChoice = 'update' | 'create';

/** 이름 비교용: 대소문자·공백 무시 ("Netflix" = "netflix", "유튜브 프리미엄" = "유튜브프리미엄") */
function nameKey(name: string) {
  return name.toLowerCase().replace(/\s+/g, '');
}

const CATEGORY_OPTIONS = CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_META[c].label }));

const MEMO_MAX_LENGTH = 100;

function billingNotice(startDate: DateKey | null, cycle: BillingCycle) {
  if (!startDate) return '시작일을 입력하면 결제 알림 일정을 알려드려요.';
  const { year, month, day } = parseDateKey(startDate);
  return cycle === 'monthly'
    ? `${month}월부터 매월 ${day}일에 결제 알림을 보내드려요.`
    : `${year}년부터 매년 ${month}월 ${day}일에 결제 알림을 보내드려요.`;
}

type ManualSubscriptionScreenProps = {
  /** 이미 등록된 구독 (같은 이름이면 중복 안내) */
  subscriptions?: Subscription[];
  /** [월 예산 연계 - 권기쁨] 마이 > 월 예산. 있으면 예산 초과 여부를 안내 */
  monthlyBudget?: number | null;
  onBack: () => void;
  onSubmit: (draft: SubscriptionDraft) => void;
  /** 저장 요청 중 */
  submitting?: boolean;
  /** 저장 실패 안내 */
  errorMessage?: string;
};

export function ManualSubscriptionScreen({
  subscriptions = [],
  monthlyBudget,
  onBack,
  onSubmit,
  submitting = false,
  errorMessage,
}: ManualSubscriptionScreenProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SubscriptionCategory | null>(null);
  const [priceInput, setPriceInput] = useState('');
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [dateInput, setDateInput] = useState('');
  const [memo, setMemo] = useState('');
  const [openSheet, setOpenSheet] = useState<'category' | 'cycle' | 'date' | null>(null);

  const [duplicateChoice, setDuplicateChoice] = useState<DuplicateChoice | null>(null);

  const price = Number(priceInput) || 0;
  const startDate = parseDateInput(dateInput);

  // [중복 구독 안내 - 권기쁨] 같은 이름의 구독이 이미 있으면 업데이트할지 새로 등록할지 고르게 한다
  const existing = useMemo(() => {
    const key = nameKey(name);
    if (!key) return undefined;
    return subscriptions.find((s) => nameKey(s.name) === key);
  }, [subscriptions, name]);

  // 이름을 바꿔서 중복 대상이 달라지면 다시 고르게 한다
  useEffect(() => {
    setDuplicateChoice(null);
  }, [existing?.id]);

  const needsDuplicateChoice = !!existing && duplicateChoice === null;
  const canSubmit =
    name.trim().length > 0 && !!category && price > 0 && !!startDate && !submitting && !needsDuplicateChoice;

  const submit = () => {
    if (!canSubmit || !category || !startDate) return;
    onSubmit({
      name: name.trim(),
      category,
      price,
      cycle,
      startDate,
      memo: memo.trim() || undefined,
      existingId: existing && duplicateChoice === 'update' ? existing.id : undefined,
    });
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader title="직접 입력" onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={styles.introText}>새 구독 정보를 입력해주세요</Text>
            <Badge label="저장 전" />
          </View>

          <ServiceNameField
            value={name}
            onChangeText={setName}
            onSelectService={(service) => {
              setName(service.name);
              setCategory(service.category);
              // 금액을 이미 입력했으면 덮어쓰지 않는다
              if (service.price && !priceInput) setPriceInput(String(service.price));
            }}
          />

          <FormField label="카테고리">
            <FormSelect
              value={category ? CATEGORY_META[category].label : undefined}
              placeholder="카테고리 선택"
              onPress={() => setOpenSheet('category')}
            />
          </FormField>

          <View style={styles.row}>
            <FormField label="결제 금액" style={styles.flex}>
              <FormInput
                value={price > 0 ? price.toLocaleString('ko-KR') : ''}
                onChangeText={(t) => setPriceInput(digitsOnly(t).slice(0, 9))}
                placeholder="0"
                keyboardType="number-pad"
                trailing={<Text style={styles.unit}>원</Text>}
                accessibilityLabel="결제 금액"
              />
            </FormField>

            <FormField label="결제 주기" style={styles.flex}>
              <FormSelect
                value={CYCLE_OPTIONS.find((o) => o.value === cycle)?.label}
                placeholder="결제 주기"
                onPress={() => setOpenSheet('cycle')}
              />
            </FormField>
          </View>

          <FormField label="시작일">
            <FormInput
              value={dateInput}
              onChangeText={(t) => setDateInput(formatDateInput(t))}
              placeholder="YYYY. MM. DD"
              keyboardType="number-pad"
              maxLength={12}
              trailing={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="달력에서 시작일 고르기"
                  hitSlop={10}
                  onPress={() => setOpenSheet('date')}
                >
                  <CalendarDaysIcon width={17} height={17} />
                </Pressable>
              }
              accessibilityLabel="시작일"
            />
          </FormField>

          <FormField label="메모 (선택)">
            <View style={[formStyles.box, styles.memoBox]}>
              <TextInput
                value={memo}
                onChangeText={setMemo}
                placeholder="구독 용도 등을 적어두세요"
                placeholderTextColor={colors.textPlaceholder}
                multiline
                maxLength={MEMO_MAX_LENGTH}
                textAlignVertical="top"
                style={styles.memoInput}
              />
            </View>
          </FormField>

          <Text style={styles.notice}>{billingNotice(startDate, cycle)}</Text>

          <BudgetImpactNotice
            monthlyBudget={monthlyBudget}
            subscriptions={subscriptions}
            price={price}
            cycle={cycle}
            replacingId={existing && duplicateChoice === 'update' ? existing.id : undefined}
          />

          {existing ? (
            <View style={styles.duplicateBox}>
              <View style={styles.duplicateHead}>
                <InfoIcon width={16} height={16} />
                <Text style={styles.duplicateTitle}>
                  {`이미 '${existing.name} ${formatWon(existing.price)}'이 등록되어 있어요.`}
                </Text>
              </View>
              <View style={styles.choiceRow}>
                {(
                  [
                    ['update', '기존 구독 업데이트'],
                    ['create', '그래도 새로 등록'],
                  ] as const
                ).map(([value, label]) => {
                  const selected = duplicateChoice === value;
                  return (
                    <Pressable
                      key={value}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => setDuplicateChoice(value)}
                      style={[styles.choiceBtn, selected && styles.choiceBtnSelected]}
                    >
                      <Text style={[styles.choiceBtnText, selected && styles.choiceBtnTextSelected]}>{label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          <View style={styles.spacer} />

          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

          <Button
            size="md"
            title={submitting ? '저장 중…' : existing && duplicateChoice === 'update' ? '기존 구독 업데이트' : '구독 저장'}
            disabled={!canSubmit}
            onPress={submit}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <OptionSheet
        visible={openSheet === 'category'}
        title="카테고리"
        options={CATEGORY_OPTIONS}
        selected={category}
        onSelect={setCategory}
        onClose={() => setOpenSheet(null)}
      />
      <OptionSheet
        visible={openSheet === 'cycle'}
        title="결제 주기"
        options={CYCLE_OPTIONS}
        selected={cycle}
        onSelect={setCycle}
        onClose={() => setOpenSheet(null)}
      />
      {openSheet === 'date' ? (
        <DatePickerSheet
          title="시작일"
          value={startDate}
          onSelect={(date) => setDateInput(formatDateInput(date))}
          onClose={() => setOpenSheet(null)}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundMuted,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    gap: spacing.md,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  introText: {
    ...typography.bodyRegular,
    color: colors.textSubtle,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  unit: {
    ...typography.formInput,
    color: colors.textTitle,
  },
  memoBox: {
    height: 80,
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
  },
  memoInput: {
    ...formStyles.input,
    alignSelf: 'stretch',
  },
  notice: {
    ...typography.meta,
    color: colors.textSubtle,
  },
  spacer: {
    flex: 1,
  },
  duplicateBox: {
    gap: spacing.sm,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  duplicateHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  duplicateTitle: {
    ...typography.small,
    flex: 1,
    color: colors.textTitle,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  choiceBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.textSubtle,
    backgroundColor: colors.white,
    alignItems: 'center',
  },
  // 선택: 지갑과 같은 짙은 색
  choiceBtnSelected: {
    borderColor: colors.walletBottom,
    backgroundColor: colors.walletBottom,
  },
  choiceBtnText: {
    ...typography.small,
    color: colors.textTitle,
  },
  choiceBtnTextSelected: {
    color: colors.white,
  },
  error: {
    ...typography.small,
    color: colors.danger,
    textAlign: 'center',
  },
});
