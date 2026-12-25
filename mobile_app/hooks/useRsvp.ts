/**
 * useRsvp — RSVP engine hook.
 * Handles play/pause/reset, word interval, ORP calculation, session tracking.
 * Direct port of web_app's useRsvp.ts composable.
 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import type { FormattedWord } from '../types';
import { canUndoReset } from '../utils/rsvpLayout';
import { averageWeight, nextWait, wordDelay } from '../utils/readingPace';
import * as db from '../db/database';

const KEEP_AWAKE_TAG = 'rsvp-reading';
/** After a longer stall, carry on from now instead of racing to catch up. */
const MAX_LAG_MS = 250;

function calcOrpIndex(word: string): number {
  if (word.length < 2) return 0;
  if (word.length >= 6) return Math.floor(word.length / 2) - 1;
  return Math.floor((word.length - 1) / 3);
}

function splitWordAtOrp(word: string, useOrp: boolean): FormattedWord {
  if (!useOrp || word.length < 2) {
    return { part1: word, focus: '', part2: '', isIntro: false };
  }
  const idx = calcOrpIndex(word);
  return {
    part1: word.substring(0, idx),
    focus: word.charAt(idx),
    part2: word.substring(idx + 1),
    isIntro: false,
  };
}

interface UseRsvpOptions {
  currentText: string;
  currentBookId: number | null;
  initialWordIndex?: number;
  /** Changes whenever the saved position was reloaded and should be applied. */
  syncToken?: number;
  initialSpeed?: number;
  initialShowFixation?: boolean;
  /** Pause after this many minutes of uninterrupted reading; 0 never does. */
  sleepMinutes?: number;
  onProgressUpdate?: (percent: number, wordIndex: number) => void;
}

export function useRsvp({
  currentText,
  currentBookId,
  initialWordIndex = 0,
  syncToken = 0,
  initialSpeed = 300,
  initialShowFixation = true,
  sleepMinutes = 0,
  onProgressUpdate,
}: UseRsvpOptions) {
  const [speed, setSpeed] = useState(initialSpeed);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wordIndex, setWordIndexState] = useState(initialWordIndex);
  const [showFixation, setShowFixation] = useState(initialShowFixation);
  const [isFinished, setIsFinished] = useState(false);
  const [resetFrom, setResetFrom] = useState<number | null>(null);
  /** Where the reading began that the sleep timer stopped. */
  const [sleepFrom, setSleepFrom] = useState<number | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionStartRef = useRef<number | null>(null);
  const wordIndexRef = useRef(wordIndex);
  const playedFromRef = useRef(wordIndex);
  const speedRef = useRef(speed);

  speedRef.current = speed;

  // The timer reads the ref, so a jump takes effect before the next word is due.
  const setWordIndex = useCallback((index: number) => {
    wordIndexRef.current = index;
    setWordIndexState(index);
  }, []);

  // ── Words array ──────────────────────────────────────────────────
  const words = useMemo<string[]>(() => {
    if (!currentText || currentText === 'Brak tekstu…') return [];
    return currentText.split(/\s+/).filter(Boolean);
  }, [currentText]);

  const pace = useMemo(() => averageWeight(words), [words]);

  // ── Progress ─────────────────────────────────────────────────────
  const progress = useMemo(() => {
    if (words.length === 0) return 0;
    return (wordIndex / words.length) * 100;
  }, [wordIndex, words.length]);

  // ── Formatted word ───────────────────────────────────────────────
  const formattedWord = useMemo<FormattedWord>(() => {
    if (wordIndex === 0 && !isPlaying && !isFinished) {
      return { part1: 'Naciśnij ', focus: 'Czytaj', part2: ' aby zacząć', isIntro: true };
    }
    if (wordIndex >= words.length) {
      // Keep the last word visible behind the celebration overlay
      if (words.length > 0) {
        return splitWordAtOrp(words[words.length - 1], showFixation);
      }
      return { part1: 'Koniec', focus: '!', part2: '', isIntro: false };
    }
    return splitWordAtOrp(words[wordIndex], showFixation);
  }, [wordIndex, isPlaying, isFinished, words, showFixation]);

  // ── Sync wordIndex when book selection loads or changes ──────────
  const initialWordIndexRef = useRef(initialWordIndex);
  useEffect(() => {
    initialWordIndexRef.current = initialWordIndex;
  }, [initialWordIndex]);

  useEffect(() => {
    setWordIndex(initialWordIndexRef.current);
    setResetFrom(null);
    setSleepFrom(null);
    // Saves the running session against the outgoing book.
    return () => pause();
  }, [currentBookId, syncToken]);

  // ── Sync settings from props ─────────────────────────────────────
  useEffect(() => { setSpeed(initialSpeed); }, [initialSpeed, syncToken]);
  useEffect(() => { setShowFixation(initialShowFixation); }, [initialShowFixation, syncToken]);

  // ── Timer management ─────────────────────────────────────────────
  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const saveSession = useCallback(async (durationSeconds: number) => {
    if (!currentBookId || durationSeconds < 3) return;
    try {
      await db.insertSession(currentBookId, durationSeconds, speedRef.current, wordIndexRef.current);
    } catch (e) {
      console.error('Failed to save reading session:', e);
    }
  }, [currentBookId]);

  const pause = useCallback(() => {
    setIsPlaying(false);
    clearTimer();
    if (sessionStartRef.current !== null) {
      const dur = Math.round((Date.now() - sessionStartRef.current) / 1000);
      saveSession(dur);
      sessionStartRef.current = null;
    }
  }, [clearTimer, saveSession]);

  const play = useCallback(() => {
    if (words.length === 0) return;
    clearTimer();
    setIsPlaying(true);
    setSleepFrom(null);
    playedFromRef.current = wordIndexRef.current;
    sessionStartRef.current = Date.now();

    let due = Date.now();
    const schedule = () => {
      const now = Date.now();
      if (now - due > MAX_LAG_MS) due = now;
      // Counting from when the word was due keeps small timer delays from adding up.
      const delay = wordDelay(words[wordIndexRef.current], speedRef.current, pace);
      due += delay;
      timerRef.current = setTimeout(step, nextWait(due, now, delay));
    };
    const step = () => {
      if (wordIndexRef.current >= words.length) {
        // Reached the end — celebrate instead of silently looping back
        pause();
        setIsFinished(true);
        onProgressUpdate?.(100, words.length);
        return;
      }
      const next = wordIndexRef.current + 1;
      setWordIndex(next);
      onProgressUpdate?.((next / words.length) * 100, next);
      schedule();
    };
    schedule();
  }, [words, pace, clearTimer, pause, setWordIndex, onProgressUpdate]);

  const toggle = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const reset = useCallback(() => {
    pause();
    setIsFinished(false);
    const from = wordIndexRef.current;
    // A second reset near the start must not replace the place worth going back to.
    if (from > 0) setResetFrom((prev) => (canUndoReset(prev, from) ? prev : from));
    setWordIndex(0);
    onProgressUpdate?.(0, 0);
  }, [pause, onProgressUpdate]);

  const undoReset = useCallback(() => {
    if (resetFrom === null || words.length === 0) return;
    pause();
    setWordIndex(resetFrom);
    setResetFrom(null);
    onProgressUpdate?.((resetFrom / words.length) * 100, resetFrom);
  }, [resetFrom, words.length, pause, onProgressUpdate]);

  const undoSleep = useCallback(() => {
    if (sleepFrom === null || words.length === 0) return;
    pause();
    setWordIndex(sleepFrom);
    setSleepFrom(null);
    onProgressUpdate?.((sleepFrom / words.length) * 100, sleepFrom);
  }, [sleepFrom, words.length, pause, setWordIndex, onProgressUpdate]);

  const rewind = useCallback(() => {
    const wordsToRewind = Math.max(10, Math.round((speedRef.current / 60) * 15));
    const next = Math.max(0, wordIndexRef.current - wordsToRewind);
    setWordIndex(next);
    onProgressUpdate?.(words.length > 0 ? (next / words.length) * 100 : 0, next);
  }, [words.length, onProgressUpdate]);

  // ── Restart after finishing (back to the start for a re-read) ─────
  const restart = useCallback(() => {
    setIsFinished(false);
    setWordIndex(0);
  }, []);

  const dismissFinish = useCallback(() => {
    setIsFinished(false);
  }, []);

  // ── Save speed & fixation to DB when the user changes them ───────
  // Not from an effect: that would write the defaults over the saved settings
  // on mount, before they have been loaded.
  const changeSpeed = useCallback((value: number) => {
    setSpeed(value);
    db.updateSettings({ readingSpeed: value }).catch((e) => console.error('Failed to save speed:', e));
  }, []);

  const changeShowFixation = useCallback((value: boolean) => {
    setShowFixation(value);
    db.updateSettings({ showFixation: value }).catch((e) => console.error('Failed to save fixation:', e));
  }, []);

  // ── Drop an expired undo so it cannot reappear after a chapter jump ─
  useEffect(() => {
    if (resetFrom !== null && !canUndoReset(resetFrom, wordIndex)) setResetFrom(null);
  }, [resetFrom, wordIndex]);

  // ── Stop and save the session when leaving the screen ────────────
  // Tabs stay mounted: a player left running would overwrite the position
  // saved by the full reader. This also runs on unmount.
  const pauseRef = useRef(pause);
  pauseRef.current = pause;
  useFocusEffect(useCallback(() => () => pauseRef.current(), []));

  // Nobody is reading once the app is in the background or the screen is locked.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') pauseRef.current();
    });
    return () => subscription.remove();
  }, []);

  // ── Keep the screen on, but only while words are running ─────────
  useEffect(() => {
    if (!isPlaying) return;
    // Best effort: some browsers do not support it, and reading works without it.
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => { deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {}); };
  }, [isPlaying]);

  // ── Sleep timer: every pause and play starts it again ────────────
  useEffect(() => {
    if (!isPlaying || sleepMinutes <= 0) return;
    const timer = setTimeout(() => {
      pauseRef.current();
      setSleepFrom(playedFromRef.current);
    }, sleepMinutes * 60_000);
    return () => clearTimeout(timer);
  }, [isPlaying, sleepMinutes]);

  return {
    speed,
    setSpeed: changeSpeed,
    isPlaying,
    sleepPaused: sleepFrom !== null,
    undoSleep,
    wordIndex,
    setWordIndex,
    showFixation,
    setShowFixation: changeShowFixation,
    words,
    progress,
    formattedWord,
    isFinished,
    play,
    pause,
    toggle,
    reset,
    undoReset,
    canUndoReset: canUndoReset(resetFrom, wordIndex),
    rewind,
    restart,
    dismissFinish,
  };
}
