import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Undo2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Action } from './DesignSystem';
import { useTheme } from '../hooks/useTheme';

/** Says why the reading position changed and offers the earlier one back. */
export default function UndoRow({ kind, onUndo }: { kind: 'reset' | 'sleep'; onUndo: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityLiveRegion="polite">
      <Text style={[styles.message, { color: colors.mutedFg }]}>{kind === 'reset' ? t('rsvpPlayer.resetDone') : t('reader.sleepPaused')}</Text>
      <Action onPress={onUndo} style={styles.button}>
        <Undo2 size={16} color={colors.primary} />
        <Text style={[styles.label, { color: colors.primary }]}>{kind === 'reset' ? t('rsvpPlayer.undoReset') : t('reader.sleepUndo')}</Text>
      </Action>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  message: { flex: 1, fontSize: 14 },
  button: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8 },
  label: { fontSize: 15, fontWeight: '700' },
});
