import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Surface } from '../DesignSystem';
import ScrubLayer from './ScrubLayer';
import { useReadingFormat } from '../../hooks/useReadingFormat';
import { useTheme } from '../../hooks/useTheme';
import { heatColors } from '../../utils/color';
import { calendarLevel, CALENDAR_STEPS, readingCalendar, streaks } from '../../utils/readingStats';

const DAYS = 7;
const DAY_LABEL_WIDTH = 34;
const PITCH = 21;
const GAP = 3;
const MONTH_HEIGHT = 20;
const MAX_WEEKS = 53;
/** A month name needs this many columns before the next one. */
const MONTH_COLUMNS = 2;
const LABELLED_DAYS = [0, 2, 4];

export default function CalendarCard({ totals }: { totals: Map<number, number> }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const format = useReadingFormat();
  const [width, setWidth] = useState(0);
  // The date, not its place: the calendar shows more or fewer weeks when its width changes.
  const [selectedDate, setSelectedDate] = useState<number | null>(null);

  const weekCount = Math.min(MAX_WEEKS, Math.max(1, Math.floor(width / PITCH)));
  const weeks = useMemo(() => readingCalendar(totals, weekCount), [totals, weekCount]);
  const days = weeks.flat().filter((day) => !day.future);
  const streak = useMemo(() => streaks(totals), [totals]);
  const heat = useMemo(() => heatColors(colors), [colors]);
  const pitch = width / weekCount;
  const cell = pitch - GAP;

  const found = days.findIndex((item) => item.date.getTime() === selectedDate);
  const selected = found < 0 ? null : found;
  const day = selected === null ? null : days[selected];
  const read = days.filter((item) => item.seconds > 0).length;
  const caption = day
    ? `${format.date(day.date, { weekday: 'long', day: 'numeric', month: 'long' })}: ${day.seconds > 0 ? format.duration(day.seconds) : t('stats.noReading')}`
    : t('stats.calendarSummary', { count: read, total: days.length });
  const months = weeks.map((week, i) => {
    const starts = i === 0 || week[0].date.getMonth() !== weeks[i - 1][0].date.getMonth();
    const next = weeks[i + MONTH_COLUMNS - 1];
    const cramped = i === 0 && next !== undefined && next[0].date.getMonth() !== week[0].date.getMonth();
    return starts && !cramped ? format.date(week[0].date, { month: 'short' }) : null;
  });
  const indexAt = (x: number, y: number) => {
    const index = Math.floor(x / pitch) * DAYS + Math.floor(y / pitch);
    return x >= 0 && y >= 0 && y < pitch * DAYS && index < days.length ? index : null;
  };

  return (
    <Surface style={styles.card}>
      <Text style={[styles.title, { color: colors.foreground }]}>{t('stats.calendar')}</Text>
      <View style={styles.streaks}>
        {[['stats.currentStreak', streak.current] as const, ['stats.longestStreak', streak.longest] as const].map(([label, value]) => (
          <View key={label} style={styles.streak} accessible>
            <Text style={[styles.detail, { color: colors.mutedFg }]}>{t(label)}</Text>
            <Text style={[styles.value, { color: colors.foreground }]}>{format.days(value)}</Text>
          </View>
        ))}
      </View>
      <View style={styles.row}>
        <View style={{ width: DAY_LABEL_WIDTH }} aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {width > 0 && LABELLED_DAYS.map((row) => (
            <Text key={row} numberOfLines={1} maxFontSizeMultiplier={1.2}
              style={[styles.axis, { top: MONTH_HEIGHT + row * pitch + cell / 2 - 8, color: colors.mutedFg }]}>
              {format.date(weeks[0][row].date, { weekday: 'short' })}
            </Text>
          ))}
        </View>
        <View style={styles.grid} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          <View style={{ height: MONTH_HEIGHT }} aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            {width > 0 && months.map((name, i) => name !== null && (
              <Text key={i} numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.axis, { left: i * pitch, color: colors.mutedFg }]}>{name}</Text>
            ))}
          </View>
          {width > 0 && (
            <View style={{ height: pitch * DAYS }}>
              <Svg width={width} height={pitch * DAYS}>
                {days.map((item, i) => (
                  <Rect key={item.date.getTime()} x={Math.floor(i / DAYS) * pitch + 1} y={(i % DAYS) * pitch + 1}
                    width={cell} height={cell} rx={4} fill={heat[calendarLevel(item.seconds)]}
                    stroke={i === selected ? colors.foreground : 'none'} strokeWidth={i === selected ? 2 : 0} />
                ))}
              </Svg>
              <ScrubLayer label={t('stats.calendar')} valueText={caption} count={days.length}
                selected={selected} onSelect={(index) => setSelectedDate(index === null ? null : days[index].date.getTime())} indexAt={indexAt} />
            </View>
          )}
        </View>
      </View>
      <Text style={[styles.detail, styles.caption, { color: colors.mutedFg }]}>{caption}</Text>
      <View style={styles.legend} accessible accessibilityLabel={t('stats.legend', { minutes: CALENDAR_STEPS[CALENDAR_STEPS.length - 1] })}>
        <Text style={[styles.legendText, { color: colors.mutedFg }]}>0</Text>
        {heat.map((color) => <View key={color} style={[styles.swatch, { backgroundColor: color }]} />)}
        <Text style={[styles.legendText, { color: colors.mutedFg }]}>{CALENDAR_STEPS[CALENDAR_STEPS.length - 1]}+ {t('stats.unit.min')}</Text>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 14 },
  title: { fontSize: 16, fontWeight: '800' },
  streaks: { flexDirection: 'row', gap: 16 },
  streak: { flex: 1 },
  value: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
  detail: { fontSize: 14, lineHeight: 20 },
  caption: { minHeight: 20 },
  row: { flexDirection: 'row' },
  grid: { flex: 1 },
  axis: { userSelect: 'none', position: 'absolute', fontSize: 11, lineHeight: 16 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end' },
  legendText: { fontSize: 12, marginHorizontal: 4 },
  swatch: { width: 14, height: 14, borderRadius: 4 },
});
