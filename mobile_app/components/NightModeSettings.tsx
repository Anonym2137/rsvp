import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { Minus, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Action, Surface } from './DesignSystem';
import SegmentedControl from './SegmentedControl';
import { useTheme } from '../hooks/useTheme';
import { MAX_DIM, SLEEP_OPTIONS, stepHour, type NightModeSetting } from '../utils/nightMode';

const MODES: NightModeSetting[] = ['off', 'on', 'auto'];
/** Screen readers and keys move the slider without ever "finishing" a slide. */
const DIM_SETTLE_MS = 300;
const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

function HourStepper({ label, hour, other, onChange }: {
  label: string; hour: number; other: number; onChange: (hour: number) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const button = (by: 1 | -1) => (
    <Action
      accessibilityLabel={t(by > 0 ? 'settings.hourLater' : 'settings.hourEarlier', { label })}
      onPress={() => onChange(stepHour(hour, by, other))}
      style={[styles.step, { backgroundColor: colors.surface2 }]}
    >
      {by > 0 ? <Plus size={18} color={colors.foreground} /> : <Minus size={18} color={colors.foreground} />}
    </Action>
  );
  return (
    <View style={styles.hourRow}>
      <Text style={[styles.title, styles.grow, { color: colors.foreground }]}>{label}</Text>
      {button(-1)}
      <Text style={[styles.hour, { color: colors.primary }]}>{formatHour(hour)}</Text>
      {button(1)}
    </View>
  );
}

export default function NightModeSettings() {
  const { t } = useTranslation();
  const { colors, night, updateNight } = useTheme();
  const [dim, setDim] = React.useState(night.dim);
  React.useEffect(() => { setDim(night.dim); }, [night.dim]);
  const dimTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const saveDim = (value: number) => {
    clearTimeout(dimTimer.current);
    updateNight({ dim: Math.min(MAX_DIM, Math.max(0, value)) });
  };
  const changeDim = (value: number) => {
    setDim(value);
    clearTimeout(dimTimer.current);
    dimTimer.current = setTimeout(() => saveDim(value), DIM_SETTLE_MS);
  };

  return (
    <Surface style={styles.card}>
      <Text style={[styles.desc, { color: colors.mutedFg }]}>{t('settings.nightDesc')}</Text>
      <SegmentedControl
        label={t('settings.nightMode')}
        options={MODES.map((mode) => ({ value: mode, label: t(`settings.nightModes.${mode}`) }))}
        value={night.mode}
        onChange={(mode) => updateNight({ mode })}
      />

      {night.mode === 'auto' && (
        <View style={styles.hours}>
          <HourStepper label={t('settings.nightFrom')} hour={night.startHour} other={night.endHour} onChange={(startHour) => updateNight({ startHour })} />
          <HourStepper label={t('settings.nightTo')} hour={night.endHour} other={night.startHour} onChange={(endHour) => updateNight({ endHour })} />
        </View>
      )}

      {night.mode !== 'off' && (
        <>
          <View>
            <View style={styles.valueRow}>
              <Text style={[styles.title, styles.grow, { color: colors.foreground }]}>{t('settings.nightDim')}</Text>
              <Text style={[styles.value, { color: colors.primary }]}>{Math.round(dim * 100)}%</Text>
            </View>
            <Slider
              accessibilityLabel={t('settings.nightDim')}
              value={night.dim}
              minimumValue={0}
              maximumValue={MAX_DIM}
              step={0.05}
              onValueChange={changeDim}
              onSlidingComplete={saveDim}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.surface3}
              thumbTintColor={colors.primary}
              style={styles.slider}
            />
          </View>

          <View style={styles.group}>
            <Text style={[styles.title, { color: colors.foreground }]}>{t('settings.sleepTimer')}</Text>
            <Text style={[styles.sub, { color: colors.mutedFg }]}>{t('settings.sleepTimerDesc')}</Text>
            <SegmentedControl
              label={t('settings.sleepTimer')}
              options={SLEEP_OPTIONS.map((minutes) => ({
                value: minutes as number,
                label: minutes === 0 ? t('settings.nightModes.off') : `${minutes} ${t('stats.unit.min')}`,
              }))}
              value={night.sleepMinutes}
              onChange={(sleepMinutes) => updateNight({ sleepMinutes })}
            />
          </View>
        </>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 18 },
  desc: { fontSize: 14, lineHeight: 20 },
  hours: { gap: 10 },
  hourRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  step: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  hour: { minWidth: 54, textAlign: 'center', fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  valueRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  value: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  slider: { width: '100%', height: 32 },
  group: { gap: 8 },
  grow: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600' },
  sub: { fontSize: 13, lineHeight: 18 },
});
