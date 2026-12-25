import type { FormattedWord } from '../types';

/** Space Mono glyphs are 0.612em wide. */
const GLYPH_ADVANCE = 0.612;
/** Letter spacing as a share of the font size, so it shrinks with the word. */
export const LETTER_SPACING = 0.047;
export const CHAR_ADVANCE = GLYPH_ADVANCE + LETTER_SPACING;
/** Below this size a word is wrapped rather than shrunk further. */
export const MIN_WORD_SIZE = 14;
const SIDE_PADDING = 6;
/** Hebrew and Arabic scripts: splitting these words into boxes would reverse them. */
const RIGHT_TO_LEFT = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

export function isRightToLeft(text: string): boolean {
  return RIGHT_TO_LEFT.test(text);
}

/** How far into the book an accidental reset can still be undone. */
export const UNDO_WORD_LIMIT = 100;

export interface WordFit { size: number; wraps: boolean }

/** Largest size, up to baseSize, at which the word fits with its focus letter in the centre. */
export function fitWord(word: FormattedWord, width: number, baseSize: number): WordFit {
  if (word.isIntro) return { size: baseSize, wraps: true };
  if (width <= 0) return { size: baseSize, wraps: false };

  const usable = width - SIDE_PADDING * 2;
  // With a centred focus letter the longer side decides, not the total length.
  // Right-to-left words are drawn whole, so for them it is the total length.
  const text = word.part1 + word.focus + word.part2;
  const chars = word.focus && !isRightToLeft(text)
    ? (Math.max(word.part1.length, word.part2.length) + 0.5) * 2
    : text.length;
  const size = Math.min(baseSize, usable / (Math.max(chars, 1) * CHAR_ADVANCE));
  return size < MIN_WORD_SIZE ? { size: MIN_WORD_SIZE, wraps: true } : { size, wraps: false };
}

export function canUndoReset(resetFrom: number | null, wordIndex: number): boolean {
  return resetFrom !== null && wordIndex <= UNDO_WORD_LIMIT && resetFrom > wordIndex;
}
