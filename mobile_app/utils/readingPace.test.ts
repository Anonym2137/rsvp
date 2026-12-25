import { averageWeight, wordDelay, wordWeight, nextWait } from './readingPace';

describe('wordWeight', () => {
  it('rests longest at sentence ends, then at clauses', () => {
    expect(wordWeight('word')).toBe(1);
    expect(wordWeight('word,')).toBeGreaterThan(1);
    expect(wordWeight('word.')).toBeGreaterThan(wordWeight('word,'));
  });
  it('sees punctuation behind closing quotes and brackets', () => {
    for (const word of ['end.”', 'end!"', 'end?)', 'koniec…»']) expect(wordWeight(word)).toBe(wordWeight('end.'));
  });
  it('does not pause inside numbers or abbreviations with inner dots', () => {
    expect(wordWeight('3.14')).toBe(1);
  });
  it('gives long words more time', () => {
    expect(wordWeight('responsibility')).toBeGreaterThan(wordWeight('reader'));
  });
});

describe('wordDelay', () => {
  it('keeps the average speed at the chosen WPM', () => {
    const words = 'It was late, and nobody noticed. The responsibility, he said, was mine!'.split(' ');
    const average = averageWeight(words);
    const total = words.reduce((sum, word) => sum + wordDelay(word, 300, average), 0);
    expect(total).toBeCloseTo(words.length * 200, 5);
  });
  it('handles empty text and the step after the last word', () => {
    expect(averageWeight([])).toBe(1);
    expect(wordDelay(undefined, 300, 1)).toBe(200);
  });
});

describe('nextWait', () => {
  it('waits until the word is due', () => {
    expect(nextWait(1100, 1000, 100)).toBe(100);
    expect(nextWait(1100, 1010, 100)).toBe(90);
  });
  it('catches up after a stall without skipping words', () => {
    expect(nextWait(900, 1000, 100)).toBe(70);
  });
});
