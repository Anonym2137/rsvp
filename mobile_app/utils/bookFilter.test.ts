import type { Book } from '../types';
import { bookStatus, DEFAULT_FILTERS, filterBooks, isBookSort, isFiltering, statusCounts, type BookFilters } from './bookFilter';

const book = (id: number, title: string, change: Partial<Book> = {}): Book => ({
  id, title, author: 'Author', cover: null, progress: 0, wordIndex: 0, isFinished: false, rating: 0, ...change,
});
const books = [
  book(4, 'Żółw', { author: 'Cat', progress: 100, wordIndex: 900, isFinished: true, rating: 5 }),
  book(3, 'Dune', { author: 'Frank Herbert', progress: 40, wordIndex: 300, rating: 3 }),
  book(2, 'emma', { author: 'Austen' }),
  book(1, 'Ulysses', { author: 'Joyce', progress: 0, wordIndex: 3 }),
];
const run = (change: Partial<BookFilters>, lastRead = new Map<number, number>()) =>
  filterBooks(books, { ...DEFAULT_FILTERS, ...change }, lastRead, 'pl').map((item) => item.id);

describe('bookStatus', () => {
  it('tells unread, started and finished books apart', () => {
    expect(books.map(bookStatus)).toEqual(['finished', 'reading', 'unread', 'reading']);
  });
  it('does not call a book finished just because its progress rounds to 100', () => {
    expect(bookStatus(book(9, 'Almost', { progress: 100, wordIndex: 1999 }))).toBe('reading');
  });
});

describe('filterBooks', () => {
  it('keeps the library order by default', () => expect(run({})).toEqual([4, 3, 2, 1]));
  it('filters by status', () => {
    expect(run({ status: 'reading' })).toEqual([3, 1]);
    expect(run({ status: 'unread' })).toEqual([2]);
    expect(run({ status: 'finished' })).toEqual([4]);
  });
  it('filters by minimum rating or no rating', () => {
    expect(run({ rating: 3 })).toEqual([4, 3]);
    expect(run({ rating: 4 })).toEqual([4]);
    expect(run({ rating: 'none' })).toEqual([2, 1]);
  });
  it('searches titles and authors and combines with the other filters', () => {
    expect(run({ query: '  HERB ' })).toEqual([3]);
    expect(run({ query: 'e', status: 'reading' })).toEqual([3, 1]);
  });
  it('sorts', () => {
    expect(run({ sort: 'title' })).toEqual([3, 2, 1, 4]);
    expect(run({ sort: 'author' })).toEqual([2, 4, 3, 1]);
    expect(run({ sort: 'progress' })).toEqual([4, 3, 2, 1]);
    expect(run({ sort: 'rating' })).toEqual([4, 3, 2, 1]);
  });
  it('puts the last read book first and never read ones at the end', () => {
    expect(run({ sort: 'recent' }, new Map([[1, 500], [3, 100]]))).toEqual([1, 3, 4, 2]);
  });
  it('does not mutate the list', () => {
    const before = books.map((item) => item.id);
    run({ sort: 'title' });
    expect(books.map((item) => item.id)).toEqual(before);
  });
});

describe('statusCounts', () => {
  it('counts what each status would show with the other filters applied', () => {
    expect(statusCounts(books, DEFAULT_FILTERS)).toEqual({ all: 4, unread: 1, reading: 2, finished: 1 });
    expect(statusCounts(books, { ...DEFAULT_FILTERS, status: 'finished', rating: 3 })).toEqual({ all: 2, unread: 0, reading: 1, finished: 1 });
  });
});

describe('isFiltering', () => {
  it('is about hidden books, not their order', () => {
    expect(isFiltering(DEFAULT_FILTERS)).toBe(false);
    expect(isFiltering({ ...DEFAULT_FILTERS, sort: 'title' })).toBe(false);
    expect(isFiltering({ ...DEFAULT_FILTERS, query: '  ' })).toBe(false);
    expect(isFiltering({ ...DEFAULT_FILTERS, rating: 'none' })).toBe(true);
    expect(isFiltering({ ...DEFAULT_FILTERS, status: 'unread' })).toBe(true);
  });
  it('recognises saved sort orders', () => {
    expect(isBookSort('recent')).toBe(true);
    expect(isBookSort('size')).toBe(false);
    expect(isBookSort(null)).toBe(false);
  });
});
