/**
 * useTheme — React context for the colour theme and night mode.
 * Both choices are persisted in AsyncStorage. While night mode is active its
 * palette replaces the chosen theme everywhere.
 */
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AppState, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DarkTheme, isThemePreference, NightTheme, THEMES, type ThemeColors, type ThemePreference,
} from '../constants/theme';
import {
  DEFAULT_NIGHT, isNightActive, parseNightSettings, toggleNight as toggled, type NightSettings,
} from '../utils/nightMode';

interface ThemeContextValue {
  /** The chosen theme; night mode does not change it. */
  preference: ThemePreference;
  colors: ThemeColors;
  isDark: boolean;
  /** True while colours follow the system setting. */
  followsSystem: boolean;
  setPreference: (preference: ThemePreference) => void;
  night: NightSettings;
  nightActive: boolean;
  updateNight: (change: Partial<Omit<NightSettings, 'override'>>) => void;
  toggleNight: () => void;
}

const THEME_KEY = 'rsvp-theme';
const NIGHT_KEY = 'rsvp-night-mode';
const SCHEDULE_CHECK_MS = 30_000;

const ThemeContext = createContext<ThemeContextValue>({
  preference: 'dark',
  colors: DarkTheme,
  isDark: true,
  followsSystem: false,
  setPreference: () => {},
  night: DEFAULT_NIGHT,
  nightActive: false,
  updateNight: () => {},
  toggleNight: () => {},
});

const save = (key: string, value: string) => {
  AsyncStorage.setItem(key, value).catch((e) => console.error(`Failed to save ${key}:`, e));
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('dark');
  const [night, setNight] = useState<NightSettings>(DEFAULT_NIGHT);
  const [now, setNow] = useState(() => new Date());
  const nightRef = useRef(night);

  const applyNight = useCallback((next: NightSettings) => {
    nightRef.current = next;
    setNight(next);
    setNow(new Date());
  }, []);

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(THEME_KEY), AsyncStorage.getItem(NIGHT_KEY)])
      .then(([savedTheme, savedNight]) => {
        if (isThemePreference(savedTheme)) setPreferenceState(savedTheme);
        applyNight(parseNightSettings(savedNight));
      })
      .catch((e) => console.error('Failed to load the theme:', e));
  }, [applyNight]);

  // Follow the schedule while the app is open and when it comes back.
  useEffect(() => {
    if (night.mode !== 'auto') return;
    const check = () => setNow(new Date());
    const timer = setInterval(check, SCHEDULE_CHECK_MS);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') check(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, [night.mode]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    save(THEME_KEY, next);
  }, []);

  const changeNight = useCallback((next: NightSettings) => {
    applyNight(next);
    save(NIGHT_KEY, JSON.stringify(next));
  }, [applyNight]);

  const updateNight = useCallback((change: Partial<Omit<NightSettings, 'override'>>) => {
    // A new mode or schedule replaces an earlier manual switch.
    const rescheduled = 'mode' in change || 'startHour' in change || 'endHour' in change;
    const current = nightRef.current;
    changeNight({ ...current, ...change, override: rescheduled ? null : current.override });
  }, [changeNight]);

  const nightActive = isNightActive(night, now);

  const toggleNight = useCallback(() => {
    changeNight(toggled(nightRef.current, new Date(), nightActive));
  }, [changeNight, nightActive]);

  const theme = THEMES[preference === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : preference];

  const value = useMemo<ThemeContextValue>(() => ({
    preference,
    colors: nightActive ? NightTheme : theme.colors,
    isDark: nightActive || theme.isDark,
    followsSystem: preference === 'system' && !nightActive,
    setPreference,
    night,
    nightActive,
    updateNight,
    toggleNight,
  }), [preference, theme, night, nightActive, setPreference, updateNight, toggleNight]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
