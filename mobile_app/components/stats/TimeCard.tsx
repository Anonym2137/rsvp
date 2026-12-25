import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Surface } from '../DesignSystem';
import ChartFrame, { type Plot } from './ChartFrame';
import { slotLabels, slotName } from './slotLabels';
import { useReadingFormat } from '../../hooks/useReadingFormat';
import { useTheme } from '../../hooks/useTheme';
import { mixHex } from '../../utils/color';
import { timeScale, type ReadingBucket, type StatsRange } from '../../utils/readingStats';

const MAX_BAR = 24;
const MIN_GAP = 2;
const MIN_BAR_HEIGHT = 3;
const CORNER = 4;
const FADED_SHARE = 0.4;

/** A bar that stands on the baseline and is rounded only at the top. */
function barPath({ band, x, y }: Plot, index: number, seconds: number): string {
  const width = Math.min(MAX_BAR, band * 0.7, band - MIN_GAP);
  const [left, bottom] = [x(index) - width / 2, y(0)];
  const top = Math.min(y(seconds), bottom - MIN_BAR_HEIGHT);
  const r = Math.min(CORNER, width / 2, bottom - top);
  return `M${left},${bottom}V${top + r}Q${left},${top} ${left + r},${top}H${left + width - r}Q${left + width},${top} ${left + width},${top + r}V${bottom}Z`;
}

interface Props {
  buckets: ReadingBucket[];
  range: StatsRange;
  total: number;
  previousTotal: number;
}

export default function TimeCard({ buckets, range, total, previousTotal }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const format = useReadingFormat();
  const [selected, setSelected] = useState<number | null>(null);

  const bucket = selected === null ? null : buckets[selected];
  const seconds = bucket ? bucket.seconds : total;
  const average = t(range === 'year' ? 'stats.monthlyAverage' : 'stats.dailyAverage', { time: format.duration(total / buckets.length) });
  const change = total - previousTotal;
  const comparison = previousTotal > 0 && Math.abs(change) >= 60
    ? t(change > 0 ? 'stats.moreThan' : 'stats.lessThan', { time: format.duration(Math.abs(change)), period: t(`stats.previous.${range}`) })
    : null;
  // Mixed instead of see-through, so the grid does not show in the bars.
  const faded = mixHex(colors.surface, colors.primary, FADED_SHARE);
  const ticks = timeScale(Math.max(...buckets.map((item) => item.seconds)));
  const current = bucket ? `${slotName(bucket, range, format.date)}: ${format.duration(seconds)}` : `${format.duration(total)}. ${average}`;

  return (
    <Surface style={styles.card}>
      <View>
        <Text style={[styles.title, { color: colors.mutedFg }]}>{t('stats.readingTime')}</Text>
        <Text style={[styles.hero, { color: colors.foreground }]}>
          {format.durationParts(seconds).map(([value, unit], i) => (
            <Text key={unit}>{i > 0 ? ' ' : ''}{value}<Text style={styles.unit}> {unit}</Text></Text>
          ))}
        </Text>
        <View style={styles.details}>
          <Text style={[styles.detail, { color: colors.mutedFg }]}>{bucket ? slotName(bucket, range, format.date) : average}</Text>
          {!bucket && comparison !== null && <Text style={[styles.detail, { color: colors.mutedFg }]}>{comparison}</Text>}
        </View>
      </View>
      <ChartFrame
        label={t('stats.readingTime')}
        valueText={current}
        ticks={ticks}
        formatTick={(tick) => format.timeTick(tick, ticks[1])}
        slotLabels={slotLabels(buckets, range, format.date)}
        selected={selected}
        onSelect={setSelected}
      >
        {(plot) => buckets.map((item, i) => item.seconds > 0 && (
          <Path key={item.start.getTime()} d={barPath(plot, i, item.seconds)} fill={selected === null || selected === i ? colors.primary : faded} />
        ))}
      </ChartFrame>
      {total === 0 && <Text style={[styles.detail, { color: colors.mutedFg }]}>{t('stats.emptyPeriod')}</Text>}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 16 },
  title: { fontSize: 15, fontWeight: '600' },
  hero: { fontSize: 48, lineHeight: 58, fontWeight: '800' },
  unit: { fontSize: 20, fontWeight: '600' },
  // Two lines are always reserved, so the chart stays put while a day is selected.
  details: { minHeight: 40 },
  detail: { fontSize: 14, lineHeight: 20 },
});
