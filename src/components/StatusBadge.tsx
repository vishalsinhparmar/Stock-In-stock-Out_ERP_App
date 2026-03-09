import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getStatusColor } from '../utils/helpers';
import { spacing, fontSize, borderRadius } from '../theme';

interface Props {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
  const color = getStatusColor(status);
  const isSmall = size === 'sm';
  return (
    <View style={[styles.badge, { backgroundColor: color + '20', borderColor: color }, isSmall && styles.badgeSm]}>
      <View style={[styles.dot, { backgroundColor: color }, isSmall && styles.dotSm]} />
      <Text style={[styles.text, { color }, isSmall && styles.textSm]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full, borderWidth: 1 },
  badgeSm: { paddingHorizontal: spacing.sm, paddingVertical: 2 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: spacing.xs },
  dotSm: { width: 5, height: 5 },
  text: { fontSize: fontSize.sm, fontWeight: '600' },
  textSm: { fontSize: fontSize.xs },
});
