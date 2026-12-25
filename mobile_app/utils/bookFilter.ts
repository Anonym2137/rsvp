import type { Book } from '../types';

export type BookStatus = 'unread' | 'reading' | 'finished';
export type StatusFilter = 'all' | BookStatus;
/** A minimum number of stars, or books without a rating. */
export type RatingFilter = 'any' | 'none' | 3 | 4 | 5;
export type BookSort = 'added' | 'recent' | 'title' | 'author' | 'progress' | 'rating';

export interface BookFilters {
  query: string;
  status: StatusFilter;
  rating: RatingFilter;
  sort: BookSort;
}

export const STATUS_FILTERS: StatusFilter[] = ['all', 'reading', 'unread', 'finished'];
export const RATING_FILTERS: RatingFilter[] = ['any', 5, 4, 3, 'none'];
export const BOOK_SORTS: BookSort[] = ['added', 'recent', 'title', 'author', 'progress', 'rating'];
export const DEFAULT_FILTERS: BookFilters = { query: '', status: 'all', rating: 'any', sort: 'added' };

export const isBookSort = (value: unknown): value is BookSort => BOOK_SORTS.includes(value as BookSort);

export function bookStatus(book: Book): BookStatus {
  if (book.isFinished) return 'finished';
  return book.wordIndex > 0 || book.progress > 0 ? 'reading' : 'unread';
}

function matches(book: Book, query: string, rating: RatingFilter): boolean {
  const text = query.trim().toLowerCase();
  if (text && !book.title.toLowerCase().includes(text) && !book.author.toLowerCase().includes(text)) return false;
  if (rating === 'any') return true;
  return rating === 'none' ? book.rating === 0 : book.rating >= rating;
}

/** Books come in the order they were added, newest first; ties keep that order. */
function compareBy(sort: BookSort, lastRead: Map<number, number>, locale: string): ((a: Book, b: Book) => number) | null {
  // One collator for the whole sort: localeCompare would build one per comparison.
  const { compare } = new Intl.Collator(locale);
  switch (sort) {
    case 'recent': return (a, b) => (lastRead.get(b.id) ?? 0) - (lastRead.get(a.id) ?? 0);
    case 'title': return (a, b) => compare(a.title, b.title);
    case 'author': return (a, b) => compare(a.author, b.author);
    case 'progress': return (a, b) => b.progress - a.progress;
    case 'rating': return (a, b) => b.rating - a.rating;
    case 'added': return null;
  }
}

export function filterBooks(books: Book[], filters: BookFilters, lastRead: Map<number, number>, locale: string): Book[] {
  const shown = books.filter((book) => matches(book, filters.query, filters.rating)
    && (filters.status === 'all' || bookStatus(book) === filters.status));
  const compare = compareBy(filters.sort, lastRead, locale);
  return compare ? [...shown].sort(compare) : shown;
}

/** How many books each status would show, given the search and rating. */
export function statusCounts(books: Book[], { query, rating }: BookFilters): Record<StatusFilter, number> {
  const statuses = books.filter((book) => matches(book, query, rating)).map(bookStatus);
  const count = (status: BookStatus) => statuses.filter((item) => item === status).length;
  return { all: statuses.length, unread: count('unread'), reading: count('reading'), finished: count('finished') };
}

/** True when some books may be hidden. Sorting hides nothing. */
export function isFiltering({ query, status, rating }: BookFilters): boolean {
  return query.trim() !== '' || status !== 'all' || rating !== 'any';
}
