import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Pressable } from './ui/pressable';
import { useTheme } from '../hooks/useTheme';

interface Props { label: string; spokenLabel?: string; count?: number; selected: boolean; onPress: () => void }

/** One choice of a group; put chips in a View with accessibilityRole="radiogroup". */
export default function Chip({ label, spokenLabel = label, count, selected, onPress }: Props) {
  const { colors } = useTheme();
  const color = selected ? colors.primaryFg : colors.foreground;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={count === undefined ? spokenLabel : `${spokenLabel}, ${count}`}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: selected ? colors.primary : colors.surface, borderColor: selected ? colors.primary : colors.border }]}
    >
      <Text style={[styles.label, { color }]}>{label}</Text>
      {count !== undefined && <Text style={[styles.count, { color: selected ? colors.primaryFg : colors.mutedFg }]}>{count}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 16, borderWidth: 1, paddingHorizontal: 14 },
  label: { fontSize: 14, fontWeight: '700' },
  count: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
