import type { ThemeColors } from '../constants/theme';

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/** Mixes two #rrggbb colours; `share` is how much of the second one shows. */
export function mixHex(from: string, to: string, share: number): string {
  const end = channels(to);
  const mixed = channels(from).map((value, i) => Math.round(value + (end[i] - value) * share));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

const HEAT_SHARES = [0, 0.3, 0.52, 0.76, 1];

/** Five steps from "nothing" to the theme's full colour, for the reading calendar. */
export function heatColors(colors: ThemeColors): string[] {
  return HEAT_SHARES.map((share) => mixHex(colors.surface2, colors.primary, share));
}
