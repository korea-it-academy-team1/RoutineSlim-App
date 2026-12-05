import { StyleSheet, Text, View } from 'react-native';

import { colors, typography } from '@/theme';

// 배지는 누를 수 없는 표시. 기본은 회색(neutral), 강조가 필요할 때만 지갑 색(strong) — 보라는 쓰지 않는다
const TONES = {
  strong: { background: colors.walletBottom, text: colors.white },
  positive: { background: colors.positiveSoft, text: colors.positive },
  neutral: { background: colors.segmentBackground, text: colors.textSubtle },
  onWallet: { background: colors.onWalletChip, text: colors.white },
};

type BadgeProps = {
  label: string;
  tone?: keyof typeof TONES;
  /** 서비스 칩처럼 정해진 톤 대신 쓸 색 (배경은 옅은 대표색, 글자는 대비가 충분한 색) */
  palette?: { background: string; text: string };
};

export function Badge({ label, tone = 'neutral', palette }: BadgeProps) {
  const { background, text } = palette ?? TONES[tone];
  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <Text style={[styles.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  label: {
    ...typography.metaBold,
  },
});
