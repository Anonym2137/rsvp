import {
  calendarLevel, dailyTotals, lastReadTimes, previousSeconds, readingBuckets, readingCalendar, speedScale, summarize, streaks, timeScale, todayMinutes, topBooks,
} from './readingStats';

const now = new Date(2026, 9, 7, 12); // Wednesday
const session = (month: number, day: number, seconds: number, wpm = 300, bookId = 1, hour = 23) => ({
  bookId, wpm, durationSeconds: seconds, createdAt: new Date(2026, month, day, hour, 59).getTime() / 1000,
});

describe('readingBuckets', () => {
  it('splits a week into seven local days and leaves missing days empty', () => {
    const days = readingBuckets([session(9, 1, 30), session(9, 1, 90), session(9, 7, 60, 300, 1, 9), session(8, 30, 100), session(9, 8, 100)], 'week', now);
    expect(days.map((day) => day.start.getDate())).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(days.map((day) => day.seconds)).toEqual([120, 0, 0, 0, 0, 0, 60]);
  });
  it('covers thirty days and twelve calendar months', () => {
    const month = readingBuckets([], 'month', now);
    expect(month).toHaveLength(30);
    expect(month[0].start).toEqual(new Date(2026, 8, 8));
    const year = readingBuckets([session(8, 30, 100), session(9, 1, 50)], 'year', now);
    expect(year).toHaveLength(12);
    expect(year[0].start).toEqual(new Date(2025, 10, 1));
    expect(year.slice(-2).map((bucket) => bucket.seconds)).toEqual([100, 50]);
  });
  it('ignores negative durations', () => {
    expect(summarize(readingBuckets([session(9, 6, -10)], 'week', now)).seconds).toBe(0);
  });
});

describe('previousSeconds', () => {
  const at = (date: Date, durationSeconds: number) => ({ bookId: 1, durationSeconds, wpm: 300, createdAt: date.getTime() / 1000 });
  const noon = new Date(2026, 9, 7, 12);

  it('covers the days before the current ones, up to the same time of day', () => {
    const sessions = [
      at(new Date(2026, 8, 23, 23), 1), // before the previous week
      at(new Date(2026, 8, 24, 8), 10),
      at(new Date(2026, 8, 30, 11), 100),
      at(new Date(2026, 8, 30, 13), 1000), // later in the day than now
      at(new Date(2026, 9, 1, 8), 10000), // current week
    ];
    expect(previousSeconds(sessions, 'week', noon)).toBe(110);
  });
  it('compares an unfinished month with the same part of that month a year before', () => {
    const sessions = [
      at(new Date(2024, 9, 31, 8), 1),
      at(new Date(2024, 10, 1, 8), 10),
      at(new Date(2025, 9, 7, 11), 100),
      at(new Date(2025, 9, 8, 8), 1000),
    ];
    expect(previousSeconds(sessions, 'year', noon)).toBe(110);
  });
  it('is zero without sessions', () => expect(previousSeconds([], 'month', noon)).toBe(0));
});

describe('summarize', () => {
  it('weighs speed by reading time and derives words from both', () => {
    const total = summarize(readingBuckets([session(9, 5, 180, 200), session(9, 6, 60, 600)], 'week', now));
    expect(total).toEqual({ seconds: 240, words: 1200, wpm: 300, maxWpm: 600 });
  });
  it('has no speed without reading', () => {
    expect(summarize(readingBuckets([], 'week', now))).toEqual({ seconds: 0, words: 0, wpm: null, maxWpm: null });
  });
});

describe('streaks', () => {
  const of = (...days: [number, number][]) => streaks(dailyTotals(days.map(([m, d]) => session(m, d, 60))), now);
  it('counts consecutive days across a month end', () => {
    expect(of([8, 29], [8, 30], [9, 1])).toEqual({ current: 0, longest: 3 });
  });
  it('keeps the streak alive until today is over', () => {
    expect(of([9, 5], [9, 6]).current).toBe(2);
    expect(of([9, 5], [9, 6], [9, 7]).current).toBe(3);
    expect(of([9, 5]).current).toBe(0);
  });
  it('is zero without sessions', () => expect(of()).toEqual({ current: 0, longest: 0 }));
  it('survives the days when clocks change', () => {
    const days = [24, 25, 26, 27].map((day) => session(9, day, 60)).concat([28, 29, 30].map((day) => session(2, day, 60)));
    expect(streaks(dailyTotals(days), new Date(2026, 9, 27, 12))).toEqual({ current: 4, longest: 4 });
    expect(streaks(dailyTotals(days), new Date(2026, 2, 30, 23, 59, 59)).current).toBe(3);
  });
});

describe('readingCalendar', () => {
  it('has full weeks from Monday, with the current week last and later days marked', () => {
    const weeks = readingCalendar(dailyTotals([session(9, 5, 600)]), 4, now);
    expect(weeks).toHaveLength(4);
    expect(weeks.every((week) => week.length === 7 && week[0].date.getDay() === 1)).toBe(true);
    expect(weeks[3][0]).toEqual({ date: new Date(2026, 9, 5), seconds: 600, future: false });
    expect(weeks[3].map((day) => day.future)).toEqual([false, false, false, true, true, true, true]);
  });
  it('grades days in fixed steps', () => {
    expect([0, 59, 9 * 60, 10 * 60, 20 * 60, 40 * 60, 9000].map(calendarLevel)).toEqual([0, 1, 1, 2, 3, 4, 4]);
  });
});

describe('topBooks', () => {
  const titles = new Map([[1, 'Dune'], [2, 'Emma']]);
  it('ranks books by time and groups those no longer in the library', () => {
    const sessions = [session(9, 5, 60, 300, 1), session(9, 6, 90, 300, 2), session(9, 6, 40, 300, 8), session(9, 6, 80, 300, 9)];
    expect(topBooks(sessions, titles, new Date(2026, 9, 1), 5)).toEqual([
      { id: null, title: null, seconds: 120 }, { id: 2, title: 'Emma', seconds: 90 }, { id: 1, title: 'Dune', seconds: 60 },
    ]);
  });
  it('respects the start and the limit', () => {
    const sessions = [session(8, 1, 999, 300, 1), session(9, 6, 90, 300, 2), session(9, 6, 10, 300, 1)];
    expect(topBooks(sessions, titles, new Date(2026, 9, 1), 1)).toEqual([{ id: 2, title: 'Emma', seconds: 90 }]);
  });
});

describe('scales', () => {
  it('uses round minutes, then round hours', () => {
    expect(timeScale(0)).toEqual([0, 300, 600]);
    expect(timeScale(14 * 60)).toEqual([0, 300, 600, 900]);
    expect(timeScale(100 * 60)).toEqual([0, 1800, 3600, 5400, 7200]);
    expect(timeScale(30 * 3600).every((tick) => tick % 3600 === 0)).toBe(true);
  });
  it('always reaches the largest value in at most five ticks', () => {
    for (const seconds of [1, 61, 599, 601, 3601, 86400, 700000, 5000000]) {
      const ticks = timeScale(seconds);
      expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(seconds);
      expect(ticks.length).toBeLessThanOrEqual(5);
    }
  });
  it('frames speeds without starting at zero', () => {
    expect(speedScale([300])).toEqual([250, 300, 350]);
    const ticks = speedScale([230, 410]);
    expect(ticks[0]).toBeLessThanOrEqual(230);
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(410);
    expect(ticks.length).toBeLessThanOrEqual(5);
    expect(speedScale([100, 1000]).length).toBeLessThanOrEqual(5);
    expect(speedScale([25])[0]).toBeGreaterThanOrEqual(0);
  });
});

describe('other figures', () => {
  it('counts only the current local day as today', () => {
    expect(todayMinutes([session(9, 6, 5400), session(9, 7, 90, 300, 1, 8), session(9, 7, 60, 300, 1, 9)], now)).toBe(3);
    expect(todayMinutes([], now)).toBe(0);
  });
  it('finds when each book was last read', () => {
    const [a, b, c] = [session(9, 1, 5), session(9, 4, 5), session(9, 2, 5, 300, 2)];
    expect(lastReadTimes([b, a, c])).toEqual(new Map([[1, b.createdAt], [2, c.createdAt]]));
  });
});
