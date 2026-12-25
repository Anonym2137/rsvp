import { canUndoReset, CHAR_ADVANCE, fitWord, isRightToLeft, MIN_WORD_SIZE, UNDO_WORD_LIMIT } from './rsvpLayout';

const word = (part1: string, focus: string, part2: string) => ({ part1, focus, part2, isIntro: false });

describe('fitWord', () => {
  it('keeps the requested size when the word fits', () => {
    expect(fitWord(word('r', 'e', 'ader'), 325, 32)).toEqual({ size: 32, wraps: false });
  });

  it('shrinks a long word until its longer side fits beside the centred focus letter', () => {
    const { size, wraps } = fitWord(word('internati', 'o', 'nalization'), 325, 32);
    expect(wraps).toBe(false);
    expect(size).toBeLessThan(32);
    expect((10 + 0.5) * size * CHAR_ADVANCE).toBeLessThanOrEqual(325 / 2);
  });

  it('measures the whole word when no letter is highlighted', () => {
    const { size } = fitWord(word('internationalization', '', ''), 325, 32);
    expect(size).toBeLessThan(32);
    expect(20 * size * CHAR_ADVANCE).toBeLessThanOrEqual(325);
  });

  it('wraps instead of becoming unreadable for extremely long tokens', () => {
    expect(fitWord(word('x'.repeat(39), 'x', 'x'.repeat(40)), 325, 32)).toEqual({ size: MIN_WORD_SIZE, wraps: true });
  });

  it('wraps the intro prompt, which is a sentence rather than a word', () => {
    expect(fitWord({ part1: 'Press ', focus: 'Read', part2: ' to start', isIntro: true }, 325, 32).wraps).toBe(true);
  });

  it('uses the requested size until the width has been measured', () => {
    expect(fitWord(word('internati', 'o', 'nalization'), 0, 32)).toEqual({ size: 32, wraps: false });
  });
});

describe('isRightToLeft', () => {
  it('detects Hebrew and Arabic but not Latin or Polish words', () => {
    expect(['שלום', 'مرحبا'].every(isRightToLeft)).toBe(true);
    expect(['reader', 'zażółć', 'whatsoever.'].some(isRightToLeft)).toBe(false);
  });
});

describe('canUndoReset', () => {
  it('is available after a reset and while the reader is still near the start', () => {
    expect(canUndoReset(1105, 0)).toBe(true);
    expect(canUndoReset(1105, UNDO_WORD_LIMIT)).toBe(true);
  });

  it('is unavailable without a reset, past the limit, or when it would not move forward', () => {
    expect(canUndoReset(null, 0)).toBe(false);
    expect(canUndoReset(1105, UNDO_WORD_LIMIT + 1)).toBe(false);
    expect(canUndoReset(5, 5)).toBe(false);
  });
});
