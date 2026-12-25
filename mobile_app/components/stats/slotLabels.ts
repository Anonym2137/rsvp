import type { ReadingBucket, StatsRange } from '../../utils/readingStats';

type FormatDate = (date: Date, options: Intl.DateTimeFormatOptions) => string;

const DAYS_BETWEEN_LABELS = 7;

/** Labels under the slots of a chart; a month of days only fits one a week. */
export function slotLabels(buckets: ReadingBucket[], range: StatsRange, date: FormatDate): (string | null)[] {
  return buckets.map(({ start }, i) => {
    if (range === 'week') return date(start, { weekday: 'short' });
    if (range === 'year') return date(start, { month: 'narrow' });
    return (buckets.length - 1 - i) % DAYS_BETWEEN_LABELS === 3 ? date(start, { day: 'numeric', month: 'short' }) : null;
  });
}

export function slotName(bucket: ReadingBucket, range: StatsRange, date: FormatDate): string {
  return date(bucket.start, range === 'year'
    ? { month: 'long', year: 'numeric' }
    : { weekday: 'long', day: 'numeric', month: 'long' });
}
