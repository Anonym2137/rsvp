import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Action, ScreenHeader, Surface } from '../../components/DesignSystem';
import SegmentedControl from '../../components/SegmentedControl';
import StateAnimation from '../../components/StateAnimation';
import CalendarCard from '../../components/stats/CalendarCard';
import RatingsSection from '../../components/stats/RatingsSection';
import SpeedCard from '../../components/stats/SpeedCard';
import StatTiles from '../../components/stats/StatTiles';
import TimeCard from '../../components/stats/TimeCard';
import TopBooksCard from '../../components/stats/TopBooksCard';
import { Design } from '../../constants/theme';
import * as db from '../../db/database';
import { useFreshData } from '../../hooks/useFreshData';
import { useReadingFormat } from '../../hooks/useReadingFormat';
import { useTheme } from '../../hooks/useTheme';
import type { Book } from '../../types';
import {
  dailyTotals, previousSeconds, readingBuckets, summarize, topBooks, type SessionRecord, type StatsRange,
} from '../../utils/readingStats';

const RANGES: StatsRange[] = ['week', 'month', 'year'];
const TOP_BOOKS = 5;

export default function StatsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const format = useReadingFormat();
  const [data, setData] = useState<{ sessions: SessionRecord[]; books: Book[] } | null>(null);
  const [range, setRange] = useState<StatsRange>('week');
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [sessions, books] = await Promise.all([db.getReadingSessions(), db.getAllBooks()]);
      setData({ sessions, books });
      setFailed(false);
    } catch (e) {
      console.error('Failed to load stats:', e);
      setFailed(true);
    }
  }, []);

  useFreshData(load);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const totals = useMemo(() => dailyTotals(data?.sessions ?? []), [data]);
  const period = useMemo(() => {
    const { sessions, books } = data ?? { sessions: [], books: [] };
    const buckets = readingBuckets(sessions, range);
    const titles = new Map(books.map((book) => [book.id, book.title]));
    return {
      buckets,
      summary: summarize(buckets),
      previous: previousSeconds(sessions, range),
      activeDays: [...totals.keys()].filter((day) => day >= buckets[0].start.getTime()).length,
      top: topBooks(sessions, titles, buckets[0].start, TOP_BOOKS),
    };
  }, [data, range, totals]);

  const { summary } = period;
  const wpm = (value: number | null) => (value === null ? { value: '—' } : { value: format.number(value), unit: t('stats.unit.wpm') });

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <ScreenHeader title={t('stats.title')} subtitle={t('stats.subtitle')} />

        {data === null && failed && (
          <Surface style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t('stats.loadError')}</Text>
            <Action onPress={load} style={[styles.retry, { backgroundColor: colors.primary }]}>
              <Text style={[styles.retryLabel, { color: colors.primaryFg }]}>{t('stats.retry')}</Text>
            </Action>
          </Surface>
        )}

        {data !== null && totals.size === 0 && (
          <Surface style={styles.empty}>
            <StateAnimation kind="book" />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t('stats.noData')}</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedFg }]}>{t('stats.noDataDesc')}</Text>
          </Surface>
        )}

        {totals.size > 0 && (
          <>
            <SegmentedControl
              label={t('stats.period')}
              options={RANGES.map((value) => ({ value, label: t(`stats.ranges.${value}`) }))}
              value={range}
              onChange={setRange}
            />
            {/* The keys drop a selected day when the period changes. */}
            <TimeCard key={`time-${range}`} buckets={period.buckets} range={range} total={summary.seconds} previousTotal={period.previous} />
            <StatTiles tiles={[
              { label: t('stats.words'), value: format.number(summary.words) },
              { label: t('stats.activeDays'), value: format.number(period.activeDays) },
              { label: t('stats.averageSpeed'), ...wpm(summary.wpm) },
              { label: t('stats.topSpeed'), ...wpm(summary.maxWpm) },
            ]} />
            <SpeedCard key={`speed-${range}`} buckets={period.buckets} range={range} average={summary.wpm} />
            <TopBooksCard books={period.top} />
            <CalendarCard totals={totals} />
          </>
        )}

        {data !== null && <RatingsSection books={data.books} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { padding: Design.spacing.lg, paddingBottom: 30, gap: 16 },
  empty: { padding: 32, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  retry: { marginTop: 12, minHeight: 48, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' },
  retryLabel: { fontSize: 15, fontWeight: '700' },
  emptyDesc: { fontSize: 14, textAlign: 'center' },
});
