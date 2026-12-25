import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Surface } from '../DesignSystem';
import { useTheme } from '../../hooks/useTheme';

export interface Tile { label: string; value: string; unit?: string }

export default function StatTiles({ tiles }: { tiles: Tile[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.grid}>
      {tiles.map((tile) => (
        <View key={tile.label} style={styles.cell} accessible accessibilityLabel={`${tile.label}: ${tile.value} ${tile.unit ?? ''}`.trim()}>
          <Surface style={styles.tile}>
            <Text style={[styles.label, { color: colors.mutedFg }]}>{tile.label}</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>
              {tile.value}{tile.unit !== undefined && <Text style={styles.unit}> {tile.unit}</Text>}
            </Text>
          </Surface>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -6 },
  cell: { width: '50%', padding: 6 },
  tile: { flexGrow: 1, padding: 16, gap: 4, justifyContent: 'space-between' },
  label: { fontSize: 14, lineHeight: 19 },
  value: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
  unit: { fontSize: 14, fontWeight: '600' },
});
