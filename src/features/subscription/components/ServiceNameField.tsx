import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ChevronDown from '@/assets/icons/chevron-down-muted.svg';
import { FormField, FormInput } from '@/components/ui/FormField';
import { colors, radius, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

import { CATEGORY_META } from '../categories';
import { normalizeServiceName, searchPopularServices, type PopularService } from '../popularServices';

/*
 * [서비스 이름 자동완성 - 권기쁨] 서비스 이름 입력칸
 * - 글자를 치면 많이 쓰는 서비스 중 맞는 것을 아래에 추천한다 ('넷플' → 넷플릭스)
 * - 오른쪽 ▼ 를 누르면 많이 쓰는 서비스 전체 목록을 연다
 * - 하나를 고르면 onSelectService 로 알려 준다 (이름·카테고리·기본 금액을 채우는 건 화면이 정한다)
 * 직접 입력 화면과 스캔 결과 화면에서 같이 쓴다.
 */
type ServiceNameFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSelectService: (service: PopularService) => void;
  label?: string;
  placeholder?: string;
};

export function ServiceNameField({
  value,
  onChangeText,
  onSelectService,
  label = '서비스 이름',
  placeholder = '예: 넷플릭스',
}: ServiceNameFieldProps) {
  const [focused, setFocused] = useState(false);
  /** ▼ 로 연 전체 목록 */
  const [listOpen, setListOpen] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (blurTimer.current) clearTimeout(blurTimer.current);
  }, []);

  const query = normalizeServiceName(value);
  const typedSuggestions = query ? searchPopularServices(value) : [];
  // 이미 목록의 이름과 똑같이 썼으면 추천을 숨긴다
  const exactMatch = typedSuggestions.some((s) => normalizeServiceName(s.name) === query);

  const suggestions = listOpen ? searchPopularServices('') : focused && !exactMatch ? typedSuggestions : [];

  const pick = (service: PopularService) => {
    onSelectService(service);
    setListOpen(false);
    setFocused(false);
  };

  return (
    <View style={styles.wrap}>
      <FormField label={label}>
        <FormInput
          value={value}
          onChangeText={(text) => {
            onChangeText(text);
            setListOpen(false);
          }}
          onFocus={() => {
            if (blurTimer.current) clearTimeout(blurTimer.current);
            setFocused(true);
          }}
          // 추천을 누르는 동안 입력칸이 먼저 포커스를 잃으므로 조금 늦게 닫는다
          onBlur={() => {
            blurTimer.current = setTimeout(() => setFocused(false), 200);
          }}
          placeholder={placeholder}
          maxLength={30}
          trailing={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={listOpen ? '많이 쓰는 서비스 닫기' : '많이 쓰는 서비스 보기'}
              hitSlop={10}
              onPress={() => setListOpen((open) => !open)}
            >
              <ChevronDown width={17} height={17} style={listOpen ? styles.chevronOpen : undefined} />
            </Pressable>
          }
        />
      </FormField>

      {suggestions.length > 0 ? (
        <View style={styles.list} accessibilityRole="list">
          {listOpen ? <Text style={styles.listTitle}>많이 쓰는 서비스</Text> : null}
          {suggestions.map((service) => (
            <Pressable
              key={service.name}
              accessibilityRole="button"
              accessibilityLabel={`${service.name} 선택`}
              onPress={() => pick(service)}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <Text style={styles.rowName} numberOfLines={1}>
                {service.name}
              </Text>
              <Text style={styles.rowMeta}>
                {CATEGORY_META[service.category].label}
                {service.price ? ` · ${formatWon(service.price)}` : ''}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  list: {
    borderRadius: radius.md,
    backgroundColor: colors.white,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.backgroundMuted,
  },
  listTitle: {
    ...typography.meta,
    color: colors.textSubtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  rowPressed: {
    backgroundColor: colors.surfaceButton,
  },
  rowName: {
    ...typography.small,
    flex: 1,
    color: colors.textTitle,
  },
  rowMeta: {
    ...typography.meta,
    color: colors.textSubtle,
  },
});
