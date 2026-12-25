import {
  DEFAULT_NIGHT, isNightActive, isWithinNight, nextBoundary, parseNightSettings, shiftHour, stepHour, toggleNight,
} from './nightMode';

const at = (hour: number, minute = 0, day = 10) => new Date(2026, 5, day, hour, minute);
const auto = { ...DEFAULT_NIGHT, mode: 'auto' as const, startHour: 21, endHour: 6 };

describe('isWithinNight', () => {
  it('covers a range that crosses midnight', () => {
    expect(isWithinNight(at(20, 59), 21, 6)).toBe(false);
    expect(isWithinNight(at(21), 21, 6)).toBe(true);
    expect(isWithinNight(at(3), 21, 6)).toBe(true);
    expect(isWithinNight(at(6), 21, 6)).toBe(false);
  });
  it('covers a range within one day', () => {
    expect(isWithinNight(at(1), 0, 5)).toBe(true);
    expect(isWithinNight(at(5), 0, 5)).toBe(false);
  });
  it('is never night when both hours are equal', () => {
    expect(isWithinNight(at(21), 21, 21)).toBe(false);
  });
});

describe('nextBoundary', () => {
  it('finds the next start or end, also across midnight', () => {
    expect(nextBoundary(at(12), 21, 6)).toEqual(at(21));
    expect(nextBoundary(at(22), 21, 6)).toEqual(at(6, 0, 11));
    expect(nextBoundary(at(21), 21, 6)).toEqual(at(6, 0, 11));
  });
});

describe('night mode switching', () => {
  it('follows the mode', () => {
    expect(isNightActive({ ...DEFAULT_NIGHT, mode: 'off' }, at(23))).toBe(false);
    expect(isNightActive({ ...DEFAULT_NIGHT, mode: 'on' }, at(12))).toBe(true);
    expect(isNightActive(auto, at(23))).toBe(true);
    expect(isNightActive(auto, at(12))).toBe(false);
  });
  it('toggles a manual mode on and off', () => {
    const on = toggleNight({ ...DEFAULT_NIGHT, mode: 'off' }, at(12));
    expect(on.mode).toBe('on');
    expect(toggleNight(on, at(12)).mode).toBe('off');
  });
  it('overrides the schedule only until its next change', () => {
    const off = toggleNight(auto, at(23));
    expect(off.mode).toBe('auto');
    expect(isNightActive(off, at(23, 30))).toBe(false);
    expect(isNightActive(off, at(12, 0, 11))).toBe(false);
    expect(isNightActive(off, at(21, 0, 11))).toBe(true);
    const early = toggleNight(auto, at(19));
    expect(isNightActive(early, at(20))).toBe(true);
    expect(isNightActive(early, at(23))).toBe(true);
    expect(isNightActive(early, at(7, 0, 11))).toBe(false);
  });
  it('switches what is on screen, even if the schedule changed a moment ago', () => {
    const on = toggleNight(auto, at(21, 0), false);
    expect(isNightActive(on, at(23))).toBe(true);
    const off = toggleNight(auto, at(6, 0, 11), true);
    expect(isNightActive(off, at(7, 0, 11))).toBe(false);
  });
  it('does not mutate its input', () => {
    const before = JSON.stringify(auto);
    toggleNight(auto, at(23));
    expect(JSON.stringify(auto)).toBe(before);
  });
});

describe('parseNightSettings', () => {
  it('falls back to defaults for missing or broken data', () => {
    expect(parseNightSettings(null)).toEqual(DEFAULT_NIGHT);
    expect(parseNightSettings('{oops')).toEqual(DEFAULT_NIGHT);
    expect(parseNightSettings('null')).toEqual(DEFAULT_NIGHT);
    expect(parseNightSettings('{"mode":"weird","startHour":99,"endHour":"6","dim":5,"sleepMinutes":-1}')).toEqual(DEFAULT_NIGHT);
  });
  it('keeps valid values, including a disabled sleep timer', () => {
    const saved = { ...auto, startHour: 22, endHour: 7, dim: 0.4, sleepMinutes: 0 };
    expect(parseNightSettings(JSON.stringify(saved))).toEqual(saved);
  });
});

it('wraps hours around midnight', () => {
  expect(shiftHour(23, 1)).toBe(0);
  expect(shiftHour(0, -1)).toBe(23);
});

describe('stepHour', () => {
  it('skips the other end of the schedule, which would leave no night at all', () => {
    expect(stepHour(20, 1, 6)).toBe(21);
    expect(stepHour(5, 1, 6)).toBe(7);
    expect(stepHour(0, -1, 23)).toBe(22);
  });
});
