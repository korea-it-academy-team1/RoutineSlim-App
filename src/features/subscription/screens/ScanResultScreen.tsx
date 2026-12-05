import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CalendarDaysIcon from '@/assets/icons/calendar-days-muted.svg';
import CircleCheckIcon from '@/assets/icons/circle-check-positive.svg';
import ExpandIcon from '@/assets/icons/expand.svg';
import InfoIcon from '@/assets/icons/info-primary.svg';
import PencilIcon from '@/assets/icons/pencil.svg';
import { BackHeader } from '@/components/common/BackHeader';
import { getServiceBrand } from '@/features/subscription/serviceBrands';
import { OptionSheet } from '@/components/common/OptionSheet';
import { Button } from '@/components/ui/Button';
import { FormField, FormInput, FormSelect } from '@/components/ui/FormField';
import { colors, radius, spacing, typography } from '@/theme';
import type { DateKey } from '@/utils/date';
import { formatWon } from '@/utils/format';

import { CATEGORY_META, CATEGORY_ORDER, categoryFromId } from '../categories';
import { BudgetImpactNotice } from '../components/BudgetImpactNotice';
import { DatePickerSheet } from '../components/DatePickerSheet';
import { ServiceLogoView } from '../components/ServiceLogoView';
import { ServiceNameField } from '../components/ServiceNameField';
import type { ScanResult, ScanResultItem, ServiceLogo, Subscription, SubscriptionCategory } from '../types';
import {
  CYCLE_OPTIONS,
  digitsOnly,
  formatDateInput,
  parseDateInput,
  type BillingCycle,
} from '../utils/billingForm';

export type ScanResultDraft = {
  name: string;
  category: SubscriptionCategory;
  /** 스캔에서 맞은 프리셋 (서비스 이름을 바꾸지 않았을 때만) */
  presetId: number | null;
  price: number;
  cycle: BillingCycle;
  nextBillingDate: DateKey;
  /** 이미 등록된 구독이면 그 id (업데이트 대상) */
  existingId?: string;
};

type DuplicateChoice = 'update' | 'create';

const CATEGORY_OPTIONS = CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_META[c].label }));

/** 등록된 구독이 아니면 서비스 이름 첫 글자로 로고를 대신한다 */
function fallbackLogo(name: string): ServiceLogo {
  return getServiceBrand(name.trim()).logo;
}

function getItemDisplayName(item: ScanResultItem): string {
  return (item.serviceName ?? item.name).trim();
}

type ScanResultScreenProps = {
  result: ScanResult;
  /** 이미 등록된 구독 (같은 이름 또는 presetId 이면 중복 안내) */
  subscriptions: Subscription[];
  onBack: () => void;
  onPreviewSource?: () => void;
  onSubmit: (draft: ScanResultDraft) => void;
  /** 저장 요청 중 */
  submitting?: boolean;
  /** 저장 실패 안내 */
  errorMessage?: string;
  /** [월 예산 연계 - 권기쁨] 마이 > 월 예산. 있으면 예산 초과 여부를 안내 */
  monthlyBudget?: number | null;
};

export function ScanResultScreen({
  result,
  subscriptions,
  monthlyBudget,
  onBack,
  onPreviewSource,
  onSubmit,
  submitting = false,
  errorMessage,
}: ScanResultScreenProps) {
  const items = result.items ?? [];
  const hasMultipleItems = items.length > 1;
  const subscriptionItems = useMemo(
    () => (hasMultipleItems ? items.filter((item) => item.subscription) : []),
    [hasMultipleItems, items],
  );
  const nonSubscriptionItems = useMemo(
    () => (hasMultipleItems ? items.filter((item) => !item.subscription) : []),
    [hasMultipleItems, items],
  );

  // (a) 구독 품목과 비구독 품목이 섞여 있는 경우
  const hasMixedItems = hasMultipleItems && subscriptionItems.length > 0 && nonSubscriptionItems.length > 0;

  // (b) 구독 결제로 보이지 않는 경우 (presetMatched === false)
  const isUnmatchedNonSubscription = result.presetMatched === false;

  const initialSelectedSubIndex = useMemo(() => {
    if (!hasMixedItems) return -1;
    const matchedIdx = subscriptionItems.findIndex(
      (item) =>
        getItemDisplayName(item) === result.name.trim() ||
        (result.presetId != null && item.presetId != null && item.presetId === result.presetId),
    );
    return matchedIdx >= 0 ? matchedIdx : 0;
  }, [hasMixedItems, subscriptionItems, result.name, result.presetId]);

  const [selectedSubIndex, setSelectedSubIndex] = useState<number>(initialSelectedSubIndex);
  const [name, setName] = useState(result.name);
  const [category, setCategory] = useState<SubscriptionCategory | null>(result.category);
  const [presetId, setPresetId] = useState<number | null>(result.presetId);
  const [priceInput, setPriceInput] = useState(result.price ? String(result.price) : '');
  const [priceFocused, setPriceFocused] = useState(false);
  const [cycle, setCycle] = useState<BillingCycle>(result.cycle);
  const [dateInput, setDateInput] = useState(result.nextBillingDate ? formatDateInput(result.nextBillingDate) : '');
  const [openSheet, setOpenSheet] = useState<'category' | 'cycle' | 'date' | null>(null);

  const [confirmedAsSubscription, setConfirmedAsSubscription] = useState<boolean>(!isUnmatchedNonSubscription);
  const [duplicateChoice, setDuplicateChoice] = useState<DuplicateChoice | null>(null);

  useEffect(() => {
    setSelectedSubIndex(initialSelectedSubIndex);
    setName(result.name);
    setCategory(result.category);
    setPresetId(result.presetId);
    setPriceInput(result.price ? String(result.price) : '');
    setCycle(result.cycle);
    setDateInput(result.nextBillingDate ? formatDateInput(result.nextBillingDate) : '');
    setConfirmedAsSubscription(result.presetMatched !== false);
    setDuplicateChoice(null);
  }, [result, initialSelectedSubIndex]);

  const handleSelectSubscriptionItem = (index: number) => {
    const picked = subscriptionItems[index];
    if (!picked) return;
    setSelectedSubIndex(index);
    const nextName = getItemDisplayName(picked);
    setName(nextName);
    setPriceInput(picked.price != null && picked.price > 0 ? String(picked.price) : '');
    const mappedCategory = categoryFromId(picked.categoryId);
    if (mappedCategory) {
      setCategory(mappedCategory);
    }
    setPresetId(picked.presetId);
  };

  const handleChangeName = (text: string) => {
    setName(text);
    if (text.trim() !== result.name.trim()) {
      setPresetId(null);
    } else if (!hasMixedItems) {
      setPresetId(result.presetId);
    }
  };

  const price = Number(priceInput) || 0;
  const nextBillingDate = parseDateInput(dateInput);
  const trimmedName = name.trim();

  const existing = useMemo(() => {
    if (!trimmedName && presetId == null) return undefined;
    return subscriptions.find((s) => {
      const sameName = trimmedName.length > 0 && s.name.trim() === trimmedName;
      const subPresetId = (s as Subscription & { presetId?: number | null }).presetId;
      const samePreset = presetId != null && subPresetId != null && subPresetId === presetId;
      return sameName || samePreset;
    });
  }, [subscriptions, trimmedName, presetId]);

  useEffect(() => {
    setDuplicateChoice(null);
  }, [existing?.id]);

  const needsSubscriptionConfirmation = isUnmatchedNonSubscription && !confirmedAsSubscription;
  const needsDuplicateSelection = !!existing && duplicateChoice === null;

  const canSubmit =
    trimmedName.length > 0 &&
    !!category &&
    price > 0 &&
    !!nextBillingDate &&
    !submitting &&
    !needsSubscriptionConfirmation &&
    !needsDuplicateSelection;

  // 인식한 값이 하나라도 비어 있으면 안내 문구를 바꾼다
  const complete = !!result.name && !!result.price && !!result.nextBillingDate && !!result.category;

  // 편집 중에는 숫자만, 아닐 때는 시안처럼 '17,000원'으로 보여준다
  const priceText = price > 0 ? (priceFocused ? price.toLocaleString('ko-KR') : formatWon(price)) : '';

  const excludedSummary = useMemo(() => {
    if (nonSubscriptionItems.length === 0) return '';
    const sample = nonSubscriptionItems
      .slice(0, 2)
      .map((item) => (item.price != null ? `${item.name} ${formatWon(item.price)}` : item.name))
      .join(', ');
    return nonSubscriptionItems.length > 2 ? `${sample} 등` : `${sample} 등`;
  }, [nonSubscriptionItems]);

  const recognizedSummary = useMemo(() => {
    const parts: string[] = [];
    if (result.storeName) {
      parts.push(`상호: ${result.storeName}`);
    }
    const itemNames =
      result.recognizedItemNames && result.recognizedItemNames.length > 0
        ? result.recognizedItemNames
        : items.map((item) => item.name).filter(Boolean);
    if (itemNames.length > 0) {
      parts.push(`품목: ${itemNames.join(', ')}`);
    }
    return parts.join('\n');
  }, [result.storeName, result.recognizedItemNames, items]);

  const submit = () => {
    if (!canSubmit || !nextBillingDate || !category) return;
    onSubmit({
      name: trimmedName,
      category,
      presetId,
      price,
      cycle,
      nextBillingDate,
      existingId: existing ? (duplicateChoice === 'update' ? existing.id : undefined) : undefined,
    });
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <BackHeader title="스캔 결과 확인" onBack={onBack} />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.success}>
            <CircleCheckIcon width={20} height={20} />
            <View style={styles.successText}>
              <Text style={styles.successTitle}>구독 정보를 찾았어요</Text>
              <Text style={styles.successBody}>
                {complete ? '정보가 맞는지 확인하고 수정해주세요.' : '읽지 못한 칸을 채워주세요.'}
              </Text>
            </View>
          </View>

          <View style={styles.source}>
            <ServiceLogoView logo={existing?.logo ?? fallbackLogo(name || result.name)} size="lg" />
            <View style={styles.sourceText}>
              <Text style={styles.sourceTitle} numberOfLines={1}>
                {result.source.title}
              </Text>
              <Text style={styles.sourceMeta} numberOfLines={1}>
                {result.source.fileName}
              </Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="원본 이미지 크게 보기" hitSlop={10} onPress={onPreviewSource}>
              <ExpandIcon width={18} height={18} />
            </Pressable>
          </View>

          {hasMixedItems ? (
            <View style={styles.mixedBox}>
              <Text style={styles.mixedTitle}>영수증에 구독이 아닌 구매도 있어요</Text>
              <Text style={styles.mixedDesc}>
                {`구독 품목만 등록돼요. ${excludedSummary ? `${excludedSummary} ` : ''}비구독 품목은 제외돼요.`}
              </Text>
              <View style={styles.itemList}>
                {items.map((item, idx) => {
                  const isSub = item.subscription;
                  const subIndex = isSub
                    ? subscriptionItems.findIndex((s) => s === item)
                    : -1;
                  const selected = isSub && subIndex === selectedSubIndex;
                  const displayName = getItemDisplayName(item);

                  return (
                    <Pressable
                      key={`${item.name}-${idx}`}
                      accessibilityRole="radio"
                      accessibilityState={{ selected, disabled: !isSub }}
                      disabled={!isSub}
                      onPress={() => isSub && handleSelectSubscriptionItem(subIndex)}
                      style={[
                        styles.itemRow,
                        !isSub && styles.itemRowDisabled,
                        selected && styles.itemRowSelected,
                      ]}
                    >
                      <View style={[styles.radioOuter, selected && styles.radioOuterSelected, !isSub && styles.radioDisabled]}>
                        {selected ? <View style={styles.radioInner} /> : null}
                      </View>
                      <View style={styles.itemInfo}>
                        <Text style={[styles.itemName, !isSub && styles.itemTextMuted]} numberOfLines={1}>
                          {displayName}
                        </Text>
                        {isSub && item.name !== displayName ? (
                          <Text style={styles.itemSubMeta} numberOfLines={1}>
                            {item.name}
                          </Text>
                        ) : null}
                      </View>
                      {isSub ? (
                        <View style={styles.subBadge}>
                          <Text style={styles.subBadgeText}>구독</Text>
                        </View>
                      ) : null}
                      <Text style={[styles.itemPrice, !isSub && styles.itemTextMuted]}>
                        {item.price != null ? formatWon(item.price) : '-'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {isUnmatchedNonSubscription ? (
            <View style={styles.unmatchedBox}>
              <Text style={styles.unmatchedTitle}>구독 결제가 아닌 것 같아요</Text>
              {recognizedSummary ? <Text style={styles.unmatchedDetail}>{recognizedSummary}</Text> : null}
              <Text style={styles.unmatchedDesc}>
                {confirmedAsSubscription
                  ? '구독 결제로 등록하도록 확인했어요. 아래 정보를 확인해 주세요.'
                  : '구독 결제가 맞다면 아래 버튼을 눌러 구독으로 등록할 수 있어요.'}
              </Text>
              <View style={styles.choiceRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setConfirmedAsSubscription(true)}
                  style={[styles.choiceBtn, confirmedAsSubscription && styles.choiceBtnSelected]}
                >
                  <Text style={[styles.choiceBtnText, confirmedAsSubscription && styles.choiceBtnTextSelected]}>
                    구독으로 등록할래요
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={onBack}
                  style={styles.choiceBtn}
                >
                  <Text style={styles.choiceBtnText}>다시 스캔하기</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <ServiceNameField
            value={name}
            onChangeText={handleChangeName}
            placeholder="서비스 이름"
            onSelectService={(service) => {
              handleChangeName(service.name);
              setCategory(service.category);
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

          <FormField label="결제 금액">
            <FormInput
              value={priceText}
              onChangeText={(t) => setPriceInput(digitsOnly(t).slice(0, 9))}
              onFocus={() => setPriceFocused(true)}
              onBlur={() => setPriceFocused(false)}
              placeholder="0원"
              keyboardType="number-pad"
              trailing={<PencilIcon width={17} height={17} />}
              accessibilityLabel="결제 금액"
            />
          </FormField>

          <FormField label="결제 주기">
            <FormSelect
              value={CYCLE_OPTIONS.find((o) => o.value === cycle)?.label}
              placeholder="결제 주기"
              onPress={() => setOpenSheet('cycle')}
            />
          </FormField>

          <FormField label="다음 결제일">
            <FormInput
              value={dateInput}
              onChangeText={(t) => setDateInput(formatDateInput(t))}
              placeholder="YYYY. MM. DD"
              keyboardType="number-pad"
              maxLength={12}
              trailing={
                // [달력 열기 - 권기쁨] 직접 입력 화면처럼 아이콘을 누르면 달력에서 고른다
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="달력에서 다음 결제일 고르기"
                  hitSlop={10}
                  onPress={() => setOpenSheet('date')}
                >
                  <CalendarDaysIcon width={17} height={17} />
                </Pressable>
              }
              accessibilityLabel="다음 결제일"
            />
          </FormField>

          {existing ? (
            <View style={styles.duplicateBox}>
              <View style={styles.notice}>
                <InfoIcon width={16} height={16} />
                <Text style={styles.duplicateTitle}>
                  {`이미 '${existing.name} ${formatWon(existing.price)}'이 등록되어 있어요.`}
                </Text>
              </View>
              <View style={styles.choiceRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setDuplicateChoice('update')}
                  style={[styles.choiceBtn, duplicateChoice === 'update' && styles.choiceBtnSelected]}
                >
                  <Text style={[styles.choiceBtnText, duplicateChoice === 'update' && styles.choiceBtnTextSelected]}>
                    기존 구독 업데이트
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setDuplicateChoice('create')}
                  style={[styles.choiceBtn, duplicateChoice === 'create' && styles.choiceBtnSelected]}
                >
                  <Text style={[styles.choiceBtnText, duplicateChoice === 'create' && styles.choiceBtnTextSelected]}>
                    그래도 새로 등록
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <BudgetImpactNotice
            monthlyBudget={monthlyBudget}
            subscriptions={subscriptions}
            price={price}
            cycle={cycle}
            replacingId={existing && duplicateChoice === 'update' ? existing.id : undefined}
          />

          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

          <View style={styles.spacer} />

          <Button
            size="md"
            title={
              submitting
                ? '저장 중…'
                : existing && duplicateChoice === 'update'
                  ? '확인하고 업데이트'
                  : '구독 저장'
            }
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
          title="다음 결제일"
          value={nextBillingDate}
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
    gap: spacing.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  success: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.positiveSoft,
  },
  successText: {
    flex: 1,
    gap: 3,
  },
  successTitle: {
    ...typography.listTitleLg,
    color: colors.positive,
  },
  successBody: {
    ...typography.meta,
    color: colors.positive,
  },
  source: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: 14,
    borderRadius: radius.xl,
    backgroundColor: colors.white,
  },
  sourceText: {
    flex: 1,
    gap: spacing.xs,
  },
  sourceTitle: {
    ...typography.listTitle,
    color: colors.textTitle,
  },
  sourceMeta: {
    ...typography.meta,
    color: colors.textSubtle,
  },
  mixedBox: {
    gap: spacing.sm,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border ?? colors.backgroundMuted,
  },
  mixedTitle: {
    ...typography.listTitle,
    color: colors.textTitle,
  },
  mixedDesc: {
    ...typography.captionSm,
    color: colors.textSubtle,
  },
  itemList: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    backgroundColor: colors.backgroundMuted,
  },
  itemRowSelected: {
    backgroundColor: colors.surfaceButton,
  },
  itemRowDisabled: {
    opacity: 0.45,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.textSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.walletBottom,
  },
  radioDisabled: {
    borderColor: colors.textSubtle,
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.walletBottom,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    ...typography.small,
    color: colors.textTitle,
  },
  itemSubMeta: {
    ...typography.captionSm,
    color: colors.textSubtle,
  },
  itemTextMuted: {
    color: colors.textSubtle,
  },
  subBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceButton,
  },
  subBadgeText: {
    ...typography.captionSm,
    color: colors.textSecondary,
  },
  itemPrice: {
    ...typography.small,
    color: colors.textTitle,
  },
  unmatchedBox: {
    gap: spacing.sm,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  unmatchedTitle: {
    ...typography.listTitle,
    color: colors.danger,
  },
  unmatchedDetail: {
    ...typography.captionSm,
    color: colors.textTitle,
  },
  unmatchedDesc: {
    ...typography.captionSm,
    color: colors.textSubtle,
  },
  duplicateBox: {
    gap: spacing.sm,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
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
    justifyContent: 'center',
  },
  // 선택: 지갑과 같은 짙은 색
  choiceBtnSelected: {
    borderColor: colors.walletBottom,
    backgroundColor: colors.walletBottom,
  },
  choiceBtnText: {
    ...typography.small,
    color: colors.textTitle,
    textAlign: 'center',
  },
  choiceBtnTextSelected: {
    color: colors.white,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  duplicateTitle: {
    ...typography.small,
    flex: 1,
    color: colors.textTitle,
  },
  error: {
    ...typography.small,
    color: colors.danger,
    textAlign: 'center',
  },
  spacer: {
    flex: 1,
  },
});
