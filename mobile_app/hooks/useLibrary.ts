/**
 * useLibrary — manages book catalogue, chapters, and current selection.
 * All data is stored locally in expo-sqlite.
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useFocusEffect } from 'expo-router';
import type { Book, BookChapter, UserSettings } from '../types';
import * as db from '../db/database';

const NO_CHAPTERS: BookChapter[] = [];

export function useLibrary() {
  const [books, setBooks] = useState<Book[]>([]);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loaded, setLoaded] = useState<{ bookId: number | null; chapters: BookChapter[] }>({ bookId: null, chapters: NO_CHAPTERS });
  const [isLoadingChapters, setIsLoadingChapters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [syncToken, setSyncToken] = useState(0);

  // ── Load books and settings ──────────────────────────────────────
  const refreshBooks = useCallback(async () => {
    try {
      const allBooks = await db.getAllBooks();
      setBooks(allBooks);
    } catch (e) {
      console.error('Failed to load books:', e);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const s = await db.getSettings();
      setSettings(s);
    } catch (e) {
      console.error('Failed to load settings:', e);
    }
  }, []);

  // Tabs stay mounted, so reload on every focus to pick up changes made on other
  // screens. One batched update keeps the book, its position and syncToken in step.
  useFocusEffect(useCallback(() => {
    let active = true;
    Promise.all([db.getAllBooks(), db.getSettings()])
      .then(([allBooks, savedSettings]) => {
        if (!active) return;
        setBooks(allBooks);
        setSettings(savedSettings);
        setSyncToken((token) => token + 1);
      })
      .catch((e) => console.error('Failed to load library:', e))
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []));

  // ── Current book ─────────────────────────────────────────────────
  const currentBook = useMemo(() => {
    if (!books.length) return null;
    if (settings?.currentBookId) {
      return books.find((b) => b.id === settings.currentBookId) ?? books[0];
    }
    return books[0];
  }, [books, settings?.currentBookId]);

  // Never pair one book's saved position with another book's text.
  const chapters = currentBook && loaded.bookId === currentBook.id ? loaded.chapters : NO_CHAPTERS;

  // ── Load chapters when current book changes ──────────────────────
  useEffect(() => {
    if (!currentBook) return;
    const bookId = currentBook.id;

    let cancelled = false;
    setIsLoadingChapters(true);

    db.getChapters(bookId)
      .then((chs) => {
        if (!cancelled) setLoaded({ bookId, chapters: chs });
      })
      .catch((e) => {
        console.error('Failed to load chapters:', e);
        if (!cancelled) setLoaded({ bookId, chapters: NO_CHAPTERS });
      })
      .finally(() => {
        if (!cancelled) setIsLoadingChapters(false);
      });

    return () => { cancelled = true; };
  }, [currentBook?.id]);

  // ── Combined text of all chapters ───────────────────────────────
  const currentText = useMemo(() => {
    if (!chapters.length) return 'Brak tekstu…';
    return chapters.map((c) => c.content).join(' ');
  }, [chapters]);

  // ── Actions ──────────────────────────────────────────────────────
  const selectBook = useCallback(async (id: number) => {
    await db.updateSettings({ currentBookId: id });
    // Load chapters for the new book
    setIsLoadingChapters(true);
    await refreshSettings();
    try {
      const chs = await db.getChapters(id);
      setLoaded({ bookId: id, chapters: chs });
    } catch (e) {
      console.error('Failed to load chapters:', e);
      setLoaded({ bookId: id, chapters: NO_CHAPTERS });
    } finally {
      setIsLoadingChapters(false);
    }
  }, [refreshSettings]);

  const updateProgress = useCallback(async (percent: number, wordIndex: number) => {
    if (!currentBook) return;
    await db.updateBookProgress(currentBook.id, percent, wordIndex);
    await refreshBooks();
  }, [currentBook, refreshBooks]);

  const removeBook = useCallback(async (id: number) => {
    await db.deleteBook(id);
    if (settings?.currentBookId === id) {
      await db.updateSettings({ currentBookId: null });
      await refreshSettings();
    }
    await refreshBooks();
  }, [settings, refreshBooks, refreshSettings]);

  return {
    books,
    currentBook,
    currentText,
    chapters,
    isLoading,
    isLoadingChapters,
    settings,
    syncToken,
    selectBook,
    updateProgress,
    refreshBooks,
    refreshSettings,
    removeBook,
  };
}
