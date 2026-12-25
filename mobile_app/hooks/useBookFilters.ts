import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';
import * as db from '../db/database';
import type { Book } from '../types';
import { useFreshData } from './useFreshData';
import { DEFAULT_FILTERS, filterBooks, isBookSort, isFiltering, statusCounts, type BookFilters } from '../utils/bookFilter';
import { lastReadTimes } from '../utils/readingStats';

const SORT_KEY = 'rsvp-library-sort';
const NEVER_READ = new Map<number, number>();

/** Search, filters and order of the library. Only the order is remembered: a
 * forgotten filter would make books seem lost the next time the app opens. */
export function useBookFilters(books: Book[]) {
  const { i18n } = useTranslation();
  const [filters, setFilters] = useState<BookFilters>(DEFAULT_FILTERS);
  const [lastRead, setLastRead] = useState(NEVER_READ);

  const sortChosen = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(SORT_KEY)
      .then((sort) => { if (isBookSort(sort) && !sortChosen.current) setFilters((current) => ({ ...current, sort })); })
      .catch((e) => console.error('Failed to load the library order:', e));
  }, []);

  useFreshData(useCallback(async () => {
    try {
      setLastRead(lastReadTimes(await db.getReadingSessions()));
    } catch (e) {
      console.error('Failed to load reading times:', e);
    }
  }, []));

  const changeFilters = useCallback((change: Partial<BookFilters>) => {
    setFilters((current) => ({ ...current, ...change }));
    if (!change.sort) return;
    sortChosen.current = true;
    AsyncStorage.setItem(SORT_KEY, change.sort).catch((e) => console.error('Failed to save the library order:', e));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters((current) => ({ ...DEFAULT_FILTERS, sort: current.sort }));
  }, []);

  return {
    filters,
    changeFilters,
    clearFilters,
    filtering: isFiltering(filters),
    shown: useMemo(() => filterBooks(books, filters, lastRead, i18n.language), [books, filters, lastRead, i18n.language]),
    counts: useMemo(() => statusCounts(books, filters), [books, filters]),
  };
}
