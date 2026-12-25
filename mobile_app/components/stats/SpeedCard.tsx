import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Circle, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Surface } from '../DesignSystem';
import ChartFrame from './ChartFrame';
import { slotLabels, slotName } from './slotLabels';
import { useReadingFormat } from '../../hooks/useReadingFormat';
import { useTheme } from '../../hooks/useTheme';
import { bucketWpm, speedScale, type ReadingBucket, type StatsRange } from '../../utils/readingStats';

const DOT = 4;
const RING = 2;
/** With more points than this, only the last and the selected one get a dot. */
const MAX_DOTS = 12;

interface Props { buckets: ReadingBucket[]; range: StatsRange; average: number | null }

export default function SpeedCard({ buckets, range, average }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const format = useReadingFormat();
  const [selected, setSelected] = useState<number | null>(null);

  const points = buckets.flatMap((bucket, index) => {
    const wpm = bucketWpm(bucket);
    return wpm === null ? [] : [{ index, wpm }];
  });
  if (average === null || points.length === 0) return null;

  const bucket = selected === null ? null : buckets[selected];
  const wpm = bucket ? bucketWpm(bucket) : average;
  const value = wpm === null ? t('stats.noReading') : `${format.number(wpm)} ${t('stats.unit.wpm')}`;
  const caption = bucket ? slotName(bucket, range, format.date) : t('stats.averageSpeed');
  const last = points[points.length - 1];

  return (
    <Surface style={styles.card}>
      <View>
        <Text style={[styles.title, { color: colors.foreground }]}>{t('stats.speed')}</Text>
        <Text style={[styles.value, { color: colors.foreground }]}>{value}</Text>
        <Text style={[styles.detail, { color: colors.mutedFg }]}>{caption}</Text>
      </View>
      <ChartFrame
        label={t('stats.speed')}
        valueText={`${caption}: ${value}`}
        ticks={speedScale(points.map((point) => point.wpm))}
        formatTick={format.number}
        slotLabels={slotLabels(buckets, range, format.date)}
        selected={selected}
        onSelect={setSelected}
      >
        {({ x, y }) => (
          <>
            {/* Days without reading have no speed; the line passes over them. */}
            <Path d={points.map((point, i) => `${i ? 'L' : 'M'}${x(point.index)},${y(point.wpm)}`).join('')}
              stroke={colors.primary} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" fill="none" />
            {points.filter((point) => points.length <= MAX_DOTS || point === last || point.index === selected).map((point) => (
              <Circle key={point.index} cx={x(point.index)} cy={y(point.wpm)} r={point.index === selected ? DOT + 2 : DOT}
                fill={colors.primary} stroke={colors.surface} strokeWidth={RING} />
            ))}
          </>
        )}
      </ChartFrame>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 12 },
  title: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
  value: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
  detail: { fontSize: 14, lineHeight: 20 },
});
