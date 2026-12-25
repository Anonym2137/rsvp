/**
 * Tests for db/database.ts — covers the web (AsyncStorage) branch end-to-end.
 * The native SQLite branch uses the same SQL verified separately against the
 * real sqlite3 engine, so here we exercise the TS logic + defaults wiring.
 */
import * as db from './database';

const store: Record<string, string> = {};

jest.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((k: string) => Promise.resolve(store[k] ?? null)),
    setItem: jest.fn((k: string, v: string) => {
      store[k] = v;
      return Promise.resolve();
    }),
    removeItem: jest.fn((k: string) => {
      delete store[k];
      return Promise.resolve();
    }),
  },
}));

describe('database (web branch)', () => {
  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k];
  });

  it('includes a session that is still being saved in the next query', async () => {
    void db.insertSession(1, 300, 300, 1500);
    expect(await db.getReadingSessions()).toHaveLength(1);
    void db.insertSession(2, 300, 400, 1500);
    expect((await db.getReadingSessions()).map(({ bookId, wpm }) => [bookId, wpm])).toEqual([[1, 300], [2, 400]]);
  });

  it('marks isFinished on reaching 100% progress', async () => {
    const id = await db.insertBook('Kniha', 'Autor');
    await db.updateBookProgress(id, 100, 500);
    const book = await db.getBookById(id);
    expect(book?.progress).toBe(100);
    expect(book?.isFinished).toBe(true);
  });

  it('does NOT mark finished below 100% (incl. rounded 99.6 -> 100 progress)', async () => {
    const id = await db.insertBook('Kniha', 'Autor');
    await db.updateBookProgress(id, 99.6, 1999);
    const book = await db.getBookById(id);
    expect(book?.progress).toBe(100); // rounded up
    expect(book?.isFinished).toBe(false); // but not finished
  });

  it('un-flags finished when progress drops back', async () => {
    const id = await db.insertBook('Kniha', 'Autor');
    await db.updateBookProgress(id, 100, 500);
    await db.updateBookProgress(id, 40, 100);
    const book = await db.getBookById(id);
    expect(book?.isFinished).toBe(false);
  });

  it('updateBookFinished toggles the flag directly', async () => {
    const id = await db.insertBook('Kniha', 'Autor');
    await db.updateBookFinished(id, true);
    expect((await db.getBookById(id))?.isFinished).toBe(true);
    await db.updateBookFinished(id, false);
    expect((await db.getBookById(id))?.isFinished).toBe(false);
  });

  it('new books default to isFinished=false', async () => {
    const id = await db.insertBook('Kniha', 'Autor');
    const book = await db.getBookById(id);
    expect(book?.isFinished).toBe(false);
  });
  it('reads all sessions without modifying saved activity', async () => {
    const saved = JSON.stringify([
      { bookId: 1, wpm: 300, createdAt: 1000, durationSeconds: 90 },
      { bookId: 1, wpm: 300, createdAt: 2000, durationSeconds: 300 },
    ]);
    store['rsvp_web_sessions'] = saved;
    expect(await db.getReadingSessions()).toEqual(JSON.parse(saved));
    expect(store['rsvp_web_sessions']).toBe(saved);
  });
});
