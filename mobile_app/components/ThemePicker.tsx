import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Pressable } from './ui/pressable';
import { useTheme } from '../hooks/useTheme';
import { THEME_IDS, THEMES, type ThemeColors, type ThemePreference } from '../constants/theme';

const OPTIONS: ThemePreference[] = ['system', ...THEME_IDS];

/** A miniature reader: the theme's background, text and focus letter. */
function Preview({ palette, letters }: { palette: ThemeColors; letters: [string, string, string] }) {
  return (
    <View style={[styles.sample, { backgroundColor: palette.background }]}>
      <Text allowFontScaling={false} style={[styles.word, { color: palette.foreground }]}>
        {letters[0]}<Text style={{ color: palette.accentEmerald }}>{letters[1]}</Text>{letters[2]}
      </Text>
      <View style={[styles.bar, { backgroundColor: palette.primary }]} />
    </View>
  );
}

export default function ThemePicker() {
  const { t } = useTranslation();
  const { colors, preference, setPreference, nightActive } = useTheme();
  return (
    <View style={styles.wrap}>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('settings.appearance')} style={styles.grid}>
        {OPTIONS.map((option) => {
          const selected = option === preference;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={t(`settings.themes.${option}`)}
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              onPress={() => setPreference(option)}
              style={styles.tile}
            >
              <View style={[styles.preview, { borderColor: selected ? colors.primary : colors.border }, nightActive && styles.dimmed]}>
                {option === 'system' ? (
                  <>
                    <Preview palette={THEMES.light.colors} letters={['', 'A', '']} />
                    <Preview palette={THEMES.dark.colors} letters={['', 'A', '']} />
                  </>
                ) : (
                  <Preview palette={THEMES[option].colors} letters={['r', 'e', 'ad']} />
                )}
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.label, { color: selected ? colors.primary : colors.mutedFg }]}
              >
                {t(`settings.themes.${option}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {nightActive && <Text style={[styles.note, { color: colors.mutedFg }]}>{t('settings.nightOverridesTheme')}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  tile: { width: '25%', alignItems: 'center', gap: 6, paddingHorizontal: 5 },
  preview: { width: '100%', height: 60, borderRadius: 16, borderWidth: 2, overflow: 'hidden', flexDirection: 'row' },
  // The light previews would be glaring at night.
  dimmed: { opacity: 0.35 },
  sample: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  word: { fontFamily: 'SpaceMono', fontSize: 15, lineHeight: 20, fontWeight: '700' },
  bar: { width: 22, height: 5, borderRadius: 3 },
  label: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  note: { fontSize: 13, lineHeight: 18, paddingHorizontal: 4 },
});
