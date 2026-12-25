export interface SessionRecord {
  bookId: number;
  durationSeconds: number;
  wpm: number;
  /** Unix time in seconds, when the session ended. */
  createdAt: number;
}

export type StatsRange = 'week' | 'month' | 'year';

export interface ReadingBucket {
  start: Date;
  seconds: number;
  words: number;
  maxWpm: number;
}

export interface CalendarDay { date: Date; seconds: number; future: boolean }
export interface BookTime { id: number | null; title: string | null; seconds: number }

const BUCKETS: Record<StatsRange, number> = { week: 7, month: 30, year: 12 };
const DAYS_IN_WEEK = 7;

// Local calendar arithmetic keeps late-night sessions on the right day, also when clocks change.
const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const addMonths = (date: Date, months: number) => new Date(date.getFullYear(), date.getMonth() + months, 1);
const endedAt = (session: SessionRecord) => new Date(session.createdAt * 1000);
const secondsOf = (session: SessionRecord) => Math.max(0, session.durationSeconds);

/** The days or months of the period that ends today. */
export function readingBuckets(sessions: SessionRecord[], range: StatsRange, now = new Date()): ReadingBucket[] {
  const count = BUCKETS[range];
  const step = range === 'year' ? addMonths : addDays;
  const first = step(startOfDay(now), 1 - count);
  const starts = Array.from({ length: count + 1 }, (_, i) => step(first, i));
  const inside = starts.slice(0, count).map((): SessionRecord[] => []);
  for (const session of sessions) {
    const time = session.createdAt * 1000;
    if (time < starts[0].getTime() || time >= starts[count].getTime()) continue;
    inside[starts.findIndex((start) => start.getTime() > time) - 1].push(session);
  }
  return inside.map((list, i) => ({
    start: starts[i],
    seconds: list.reduce((sum, session) => sum + secondsOf(session), 0),
    // Not the stored words_read: that column holds the position in the book.
    words: list.reduce((sum, session) => sum + (secondsOf(session) / 60) * session.wpm, 0),
    maxWpm: list.reduce((max, session) => Math.max(max, session.wpm), 0),
  }));
}

/** Time read in the period before. It stops where the current one has got to:
 * a day or month that is not over yet must not be compared with a whole one. */
export function previousSeconds(sessions: SessionRecord[], range: StatsRange, now = new Date()): number {
  const count = BUCKETS[range];
  const start = (range === 'year' ? addMonths : addDays)(startOfDay(now), 1 - count * 2);
  const end = new Date(now);
  if (range === 'year') end.setMonth(end.getMonth() - count);
  else end.setDate(end.getDate() - count);
  return sessions
    .filter((session) => endedAt(session) >= start && endedAt(session) < end)
    .reduce((sum, session) => sum + secondsOf(session), 0);
}

export function bucketWpm({ seconds, words }: { seconds: number; words: number }): number | null {
  return seconds > 0 ? Math.round(words / (seconds / 60)) : null;
}

export function summarize(buckets: ReadingBucket[]) {
  const seconds = buckets.reduce((sum, bucket) => sum + bucket.seconds, 0);
  const words = buckets.reduce((sum, bucket) => sum + bucket.words, 0);
  return {
    seconds,
    words: Math.round(words),
    wpm: bucketWpm({ seconds, words }),
    maxWpm: Math.max(0, ...buckets.map((bucket) => bucket.maxWpm)) || null,
  };
}

/** Seconds read per local day, keyed by the day's start. */
export function dailyTotals(sessions: SessionRecord[]): Map<number, number> {
  const totals = new Map<number, number>();
  for (const session of sessions) {
    if (secondsOf(session) === 0) continue;
    const day = startOfDay(endedAt(session)).getTime();
    totals.set(day, (totals.get(day) ?? 0) + secondsOf(session));
  }
  return totals;
}

export function todayMinutes(sessions: SessionRecord[], now = new Date()): number {
  return Math.round((dailyTotals(sessions).get(startOfDay(now).getTime()) ?? 0) / 60);
}

export function streaks(totals: Map<number, number>, now = new Date()): { current: number; longest: number } {
  const lengthEndingAt = (day: Date) => {
    let length = 0;
    while (totals.has(addDays(day, -length).getTime())) length++;
    return length;
  };
  const today = startOfDay(now);
  const lastDays = [...totals.keys()].map((time) => new Date(time)).filter((day) => !totals.has(addDays(day, 1).getTime()));
  return {
    // Today still counts as open: yesterday's streak is not lost yet.
    current: lengthEndingAt(today) || lengthEndingAt(addDays(today, -1)),
    longest: Math.max(0, ...lastDays.map(lengthEndingAt)),
  };
}

/** Full weeks from Monday to Sunday, the current week last. */
export function readingCalendar(totals: Map<number, number>, weeks: number, now = new Date()): CalendarDay[][] {
  const today = startOfDay(now);
  const monday = addDays(today, -((today.getDay() + 6) % DAYS_IN_WEEK));
  const first = addDays(monday, -(weeks - 1) * DAYS_IN_WEEK);
  return Array.from({ length: weeks }, (_, week) => Array.from({ length: DAYS_IN_WEEK }, (__, day) => {
    const date = addDays(first, week * DAYS_IN_WEEK + day);
    return { date, seconds: totals.get(date.getTime()) ?? 0, future: date > today };
  }));
}

/** Minutes from which a day gets a stronger colour. */
export const CALENDAR_STEPS = [10, 20, 40] as const;

export function calendarLevel(seconds: number): number {
  if (seconds <= 0) return 0;
  return 1 + CALENDAR_STEPS.filter((minutes) => seconds >= minutes * 60).length;
}

/** Most read books since `start`. Books no longer in the library share one row. */
export function topBooks(sessions: SessionRecord[], titles: Map<number, string>, start: Date, limit: number): BookTime[] {
  const seconds = new Map<number | null, number>();
  for (const session of sessions) {
    if (endedAt(session) < start || secondsOf(session) === 0) continue;
    const id = titles.has(session.bookId) ? session.bookId : null;
    seconds.set(id, (seconds.get(id) ?? 0) + secondsOf(session));
  }
  return [...seconds]
    .map(([id, total]) => ({ id, title: id === null ? null : titles.get(id) ?? null, seconds: total }))
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, limit);
}

export function lastReadTimes(sessions: SessionRecord[]): Map<number, number> {
  const times = new Map<number, number>();
  for (const { bookId, createdAt } of sessions) times.set(bookId, Math.max(createdAt, times.get(bookId) ?? 0));
  return times;
}

const MAX_INTERVALS = 4;
const TIME_STEPS = [5, 10, 15, 30, 60, 120, 180, 300, 600, 1200, 3000, 6000].map((minutes) => minutes * 60);
const SPEED_STEPS = [50, 100, 200, 250, 500];

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);

/** Axis ticks in seconds, from zero to at least `max`. */
export function timeScale(max: number): number[] {
  const largest = TIME_STEPS[TIME_STEPS.length - 1];
  const step = TIME_STEPS.find((size) => max / size <= MAX_INTERVALS) ?? Math.ceil(max / MAX_INTERVALS / largest) * largest;
  return range(0, Math.max(2, Math.ceil(max / step)) * step, step);
}

/** Axis ticks around the given speeds. A speed trend does not need to start at zero. */
export function speedScale(speeds: number[]): number[] {
  const [low, high] = [Math.min(...speeds), Math.max(...speeds)];
  for (const step of SPEED_STEPS) {
    let [from, to] = [Math.floor(low / step) * step, Math.ceil(high / step) * step];
    if (from === to) [from, to] = [Math.max(0, from - step), to + step];
    if ((to - from) / step <= MAX_INTERVALS) return range(from, to, step);
  }
  return [0, high];
}
