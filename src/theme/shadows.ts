import type { ViewStyle } from 'react-native';

export const shadows = {
  card: { boxShadow: '0px 3px 14px 0px rgba(40, 43, 72, 0.06)' },
  fab: { boxShadow: '0px 10px 20px -8px rgba(20, 22, 34, 0.5)' },
  fabPressed: { boxShadow: '0px 6px 12px -6px rgba(20, 22, 34, 0.5)' },
  wallet: { boxShadow: '0px 16px 32px -20px rgba(20, 22, 34, 0.6)' },
  floatingCard: { boxShadow: '0px 8px 20px -12px rgba(20, 22, 34, 0.3)' },
  serviceCard: { boxShadow: '0px 2px 8px 0px rgba(20, 22, 34, 0.14)' },
} satisfies Record<string, ViewStyle>;
