/**
 * Design tokens – dark & light theme palettes.
 * Oklch values from web_app CSS converted to hex equivalents for React Native.
 */

export const DarkTheme = {
  background:    '#151020',
  surface:       '#211a30',
  surface2:      '#2c2240',
  surface3:      '#3a2e50',

  foreground:    '#faf7ff',
  mutedFg:       '#b8adc9',
  subtleFg:      '#9789ac',

  border:        '#473759',
  borderSubtle:  '#30253e',

  primary:       '#a78bfa',
  primaryFg:     '#211238',
  primaryMuted:  'rgba(167,139,250,0.16)',
  primaryHover:  '#c4b5fd',

  accentEmerald:      '#34d399',
  accentEmeraldMuted: 'rgba(52,211,153,0.12)',
  accentAmber:        '#fbbf24',
  accentAmberMuted:   'rgba(251,191,36,0.12)',
  accentRed:          '#ef4444',
  accentRedMuted:     'rgba(239,68,68,0.12)',

  inputBg:      '#211a30',
  ring:         'rgba(99,102,241,0.5)',
};

export const LightTheme = {
  background:    '#faf7ff',
  surface:       '#ffffff',
  surface2:      '#f0eafa',
  surface3:      '#e4daf4',

  foreground:    '#271b3a',
  mutedFg:       '#70627f',
  subtleFg:      '#786a86',

  border:        '#ded2ef',
  borderSubtle:  '#ede5f5',

  primary:       '#7c3aed',
  primaryFg:     '#ffffff',
  primaryMuted:  'rgba(124,58,237,0.10)',
  primaryHover:  '#6d28d9',

  accentEmerald:      '#059669',
  accentEmeraldMuted: 'rgba(5,150,105,0.10)',
  accentAmber:        '#d97706',
  accentAmberMuted:   'rgba(217,119,6,0.10)',
  accentRed:          '#dc2626',
  accentRedMuted:     'rgba(220,38,38,0.10)',

  inputBg:      '#ffffff',
  ring:         'rgba(79,70,229,0.4)',
};

export type ThemeColors = typeof DarkTheme;

/** True black for OLED screens. */
export const BlackTheme: ThemeColors = {
  background: '#000000',
  surface: '#0e0e11',
  surface2: '#1a1a1f',
  surface3: '#2a2a31',

  foreground: '#ededf0',
  mutedFg: '#a3a3ad',
  subtleFg: '#8a8a94',

  border: '#33333b',
  borderSubtle: '#1f1f25',

  primary: '#b9a5fb',
  primaryFg: '#160c2b',
  primaryMuted: 'rgba(185,165,251,0.16)',
  primaryHover: '#cdbffc',

  accentEmerald: '#34d399',
  accentEmeraldMuted: 'rgba(52,211,153,0.12)',
  accentAmber: '#fbbf24',
  accentAmberMuted: 'rgba(251,191,36,0.12)',
  accentRed: '#f26d6d',
  accentRedMuted: 'rgba(242,109,109,0.12)',

  inputBg: '#0e0e11',
  ring: 'rgba(185,165,251,0.5)',
};

/** Deep blue with an orange focus letter. */
export const OceanTheme: ThemeColors = {
  background: '#0b1622',
  surface: '#122131',
  surface2: '#1b2e42',
  surface3: '#274059',

  foreground: '#eaf4fb',
  mutedFg: '#a3bacd',
  subtleFg: '#839db3',

  border: '#2f4a63',
  borderSubtle: '#1e3347',

  primary: '#5cc3f0',
  primaryFg: '#04202f',
  primaryMuted: 'rgba(92,195,240,0.16)',
  primaryHover: '#8ad5f5',

  accentEmerald: '#ffb454',
  accentEmeraldMuted: 'rgba(255,180,84,0.12)',
  accentAmber: '#fbbf24',
  accentAmberMuted: 'rgba(251,191,36,0.12)',
  accentRed: '#ff7a75',
  accentRedMuted: 'rgba(255,122,117,0.12)',

  inputBg: '#122131',
  ring: 'rgba(92,195,240,0.5)',
};

/** Dark green with a golden focus letter. */
export const ForestTheme: ThemeColors = {
  background: '#0f1712',
  surface: '#18231c',
  surface2: '#223128',
  surface3: '#304438',

  foreground: '#eef5ee',
  mutedFg: '#a9bdad',
  subtleFg: '#8aa08f',

  border: '#3a5143',
  borderSubtle: '#263a2e',

  primary: '#7fcf95',
  primaryFg: '#08210f',
  primaryMuted: 'rgba(127,207,149,0.16)',
  primaryHover: '#a3ddb3',

  accentEmerald: '#f2b84b',
  accentEmeraldMuted: 'rgba(242,184,75,0.12)',
  accentAmber: '#fbbf24',
  accentAmberMuted: 'rgba(251,191,36,0.12)',
  accentRed: '#f58078',
  accentRedMuted: 'rgba(245,128,120,0.12)',

  inputBg: '#18231c',
  ring: 'rgba(127,207,149,0.5)',
};

/** Warm paper. */
export const SepiaTheme: ThemeColors = {
  background: '#f6ecd9',
  surface: '#fdf6e7',
  surface2: '#eddfc6',
  surface3: '#e0cfb0',

  foreground: '#3d2f1f',
  mutedFg: '#6b5740',
  subtleFg: '#75614a',

  border: '#d9c7a6',
  borderSubtle: '#e8dabf',

  primary: '#8f4a1c',
  primaryFg: '#fff8ec',
  primaryMuted: 'rgba(143,74,28,0.10)',
  primaryHover: '#733a14',

  accentEmerald: '#b3401f',
  accentEmeraldMuted: 'rgba(179,64,31,0.10)',
  accentAmber: '#b26a00',
  accentAmberMuted: 'rgba(178,106,0,0.10)',
  accentRed: '#b3261e',
  accentRedMuted: 'rgba(179,38,30,0.10)',

  inputBg: '#fdf6e7',
  ring: 'rgba(143,74,28,0.5)',
};

/** Soft pink with a teal focus letter. */
export const RoseTheme: ThemeColors = {
  background: '#fff6f7',
  surface: '#ffffff',
  surface2: '#fbe6ea',
  surface3: '#f5d3da',

  foreground: '#3b1822',
  mutedFg: '#7d5561',
  subtleFg: '#846069',

  border: '#efcdd5',
  borderSubtle: '#f8e1e6',

  primary: '#be2f5b',
  primaryFg: '#ffffff',
  primaryMuted: 'rgba(190,47,91,0.10)',
  primaryHover: '#9d2249',

  accentEmerald: '#0f7f86',
  accentEmeraldMuted: 'rgba(15,127,134,0.10)',
  accentAmber: '#c26a00',
  accentAmberMuted: 'rgba(194,106,0,0.10)',
  accentRed: '#c62828',
  accentRedMuted: 'rgba(198,40,40,0.10)',

  inputBg: '#ffffff',
  ring: 'rgba(190,47,91,0.5)',
};

/** Night mode: amber on black. Blue is always the weakest channel, and the
 * focus letter stands out by brightness as well as hue. */
export const NightTheme: ThemeColors = {
  background: '#000000',
  surface: '#0f0803',
  surface2: '#1b0f06',
  surface3: '#2b190b',

  foreground: '#c07f41',
  mutedFg: '#b57639',
  subtleFg: '#a86e37',

  border: '#3a2412',
  borderSubtle: '#25160a',

  primary: '#c9762f',
  primaryFg: '#120800',
  primaryMuted: 'rgba(201,118,47,0.16)',
  primaryHover: '#dc8a42',

  accentEmerald: '#ffb35c',
  accentEmeraldMuted: 'rgba(255,179,92,0.12)',
  accentAmber: '#e0912f',
  accentAmberMuted: 'rgba(224,145,47,0.12)',
  accentRed: '#e0583c',
  accentRedMuted: 'rgba(224,88,60,0.12)',

  inputBg: '#0f0803',
  ring: 'rgba(201,118,47,0.5)',
};

export const THEMES = {
  light: { colors: LightTheme as ThemeColors, isDark: false },
  sepia: { colors: SepiaTheme, isDark: false },
  rose: { colors: RoseTheme, isDark: false },
  dark: { colors: DarkTheme, isDark: true },
  black: { colors: BlackTheme, isDark: true },
  ocean: { colors: OceanTheme, isDark: true },
  forest: { colors: ForestTheme, isDark: true },
} as const;

export type ThemeId = keyof typeof THEMES;
export type ThemePreference = ThemeId | 'system';

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || THEME_IDS.includes(value as ThemeId);
}

export const Design = {
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { control: 16, card: 28, sheet: 32 },
  type: { title: 30, heading: 20, body: 15, caption: 12 },
} as const;
