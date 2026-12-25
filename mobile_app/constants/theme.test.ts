import { NightTheme, THEME_IDS, THEMES, type ThemeColors } from './theme';

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const palettes: [string, ThemeColors][] = [
  ...THEME_IDS.map((id): [string, ThemeColors] => [id, THEMES[id].colors]),
  ['night', NightTheme],
];

describe.each(palettes)('%s theme contrast', (_name, c) => {
  it('keeps text readable on every surface it is used on', () => {
    for (const surface of [c.background, c.surface, c.surface2]) {
      expect(contrast(c.foreground, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.mutedFg, surface)).toBeGreaterThanOrEqual(4.5);
    }
    for (const surface of [c.background, c.surface]) {
      expect(contrast(c.subtleFg, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c.primary, surface)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(c.primaryFg, c.primary)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the large focus letter visible', () => {
    expect(contrast(c.accentEmerald, c.surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(c.accentEmerald, c.background)).toBeGreaterThanOrEqual(3);
  });
});

describe('night theme', () => {
  it('uses a black background and only warm colours, with blue always the weakest channel', () => {
    expect(NightTheme.background).toBe('#000000');
    for (const value of Object.values(NightTheme)) {
      const [r, g, b] = value.startsWith('#') ? channels(value) : value.match(/[\d.]+/g)!.map(Number);
      expect(b).toBeLessThanOrEqual(g);
      expect(g).toBeLessThanOrEqual(r);
      expect(b).toBeLessThan(100);
    }
  });

  it('separates the focus letter by brightness, not only by hue', () => {
    expect(contrast(NightTheme.accentEmerald, NightTheme.foreground)).toBeGreaterThanOrEqual(1.5);
  });
});
