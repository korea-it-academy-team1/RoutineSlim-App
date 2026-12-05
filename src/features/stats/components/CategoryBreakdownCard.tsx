import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/common/Card';
import { CATEGORY_META } from '@/features/subscription/categories';
import { colors, spacing, typography } from '@/theme';
import { formatWon } from '@/utils/format';

import type { CategorySummary } from '../utils/summarizeByCategory';

type CategoryBreakdownCardProps = {
  categories: CategorySummary[];
};

export function CategoryBreakdownCard({ categories }: CategoryBreakdownCardProps) {
  return (
    <Card style={styles.card}>
      {categories.map((c, index) => (
        <Fragment key={c.category}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.group}>
            <View style={styles.totalRow}>
              <View style={[styles.key, { backgroundColor: CATEGORY_META[c.category].color }]} />
              <Text style={styles.categoryName}>{CATEGORY_META[c.category].label}</Text>
              <Text style={styles.categoryTotal}>{formatWon(c.total)}</Text>
            </View>
            {/* 전체 대비 비중 막대 */}
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.round(c.ratio * 1000) / 10}%`, backgroundColor: CATEGORY_META[c.category].color },
                ]}
              />
            </View>
            {c.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.itemPrice}>{formatWon(item.amount)}</Text>
              </View>
            ))}
          </View>
        </Fragment>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  group: {
    gap: 6,
    paddingVertical: 14,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  key: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryName: {
    ...typography.cardTitle,
    flex: 1,
    color: colors.textTitle,
  },
  categoryTotal: {
    ...typography.cardTitle,
    color: colors.textTitle,
    fontVariant: ['tabular-nums'],
  },
  track: {
    height: 4,
    marginLeft: spacing.lg,
    marginTop: 2,
    marginBottom: 2,
    borderRadius: 2,
    backgroundColor: colors.surfaceButton,
    overflow: 'hidden',
  },
  fill: {
    height: 4,
    borderRadius: 2,
  },
  itemRow: {
    flexDirection: 'row',
    paddingLeft: spacing.lg,
  },
  itemName: {
    ...typography.body13,
    flex: 1,
    color: colors.textSecondary,
  },
  itemPrice: {
    ...typography.body13,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
});
