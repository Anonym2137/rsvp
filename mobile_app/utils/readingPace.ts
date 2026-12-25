/** Relative time each word stays on screen, so sentences can be taken in. */
const SENTENCE_END = /[.!?…]["'”’»)\]]*$/;
const CLAUSE_END = /[,;:–—]["'”’»)\]]*$/;
const LONG_WORD = 9;

export function wordWeight(word: string): number {
  const pause = SENTENCE_END.test(word) ? 1.2 : CLAUSE_END.test(word) ? 0.5 : 0;
  const length = word.length >= LONG_WORD ? 0.3 : 0;
  return 1 + pause + length;
}

export function averageWeight(words: string[]): number {
  if (words.length === 0) return 1;
  return words.reduce((sum, word) => sum + wordWeight(word), 0) / words.length;
}

/** Dividing by the text's average weight keeps the overall speed at the chosen WPM. */
export function wordDelay(word: string | undefined, wpm: number, average: number): number {
  const base = 60_000 / wpm;
  return word === undefined ? base : (base * wordWeight(word)) / average;
}

/** Share of its time a word always gets, even while catching up after a stall. */
const MIN_SHARE = 0.7;

/** Time to wait for a word due at `due`; lost time is recovered over several words. */
export function nextWait(due: number, now: number, delay: number): number {
  return Math.max(delay * MIN_SHARE, due - now);
}
