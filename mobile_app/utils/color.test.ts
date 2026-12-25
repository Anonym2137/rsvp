import { NightTheme, THEMES } from '../constants/theme';
import { heatColors, mixHex } from './color';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

it('mixes two colours', () => {
  expect(mixHex('#000000', '#ffffff', 0)).toBe('#000000');
  expect(mixHex('#000000', '#ffffff', 1)).toBe('#ffffff');
  expect(mixHex('#102030', '#305070', 0.5)).toBe('#203850');
});

const palettes = [...Object.entries(THEMES).map(([id, theme]) => [id, theme.colors] as const), ['night', NightTheme] as const];
it.each(palettes)('%s: calendar steps are ordered and tell reading from no reading', (_, colors) => {
  const steps = heatColors(colors);
  const strength = steps.map((step) => contrast(step, colors.surface));
  expect(strength).toEqual([...strength].sort((a, b) => a - b));
  for (let i = 1; i < steps.length; i++) expect(contrast(steps[i], steps[i - 1])).toBeGreaterThan(1.2);
  expect(strength[strength.length - 1]).toBeGreaterThan(3);
});
