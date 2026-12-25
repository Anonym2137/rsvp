import { Design } from '../../constants/theme';
import { ScreenHeader, Action, Surface } from '../../components/DesignSystem';
import React from 'react';
import Constants from 'expo-constants';
import appConfig from '../../app.json';
import { View, Text, ScrollView,  Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { Gauge, Eye, Info, Zap, Languages } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';
import ThemePicker from '../../components/ThemePicker';
import NightModeSettings from '../../components/NightModeSettings';
import { useLibrary } from '../../hooks/useLibrary';
import * as db from '../../db/database';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const { colors, isDark } = useTheme();
  const { settings, refreshSettings } = useLibrary();

  const speed = settings?.readingSpeed ?? 300;
  const showFixation = settings?.showFixation ?? true;

  const handleSpeedChange = async (val: number) => {
    await db.updateSettings({ readingSpeed: Math.round(val) });
    await refreshSettings();
  };

  const handleFixationToggle = async (val: boolean) => {
    await db.updateSettings({ showFixation: val });
    await refreshSettings();
  };

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'pl' ? 'en' : 'pl');
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={{ paddingHorizontal: 0 }}><ScreenHeader title={t('settings.title')} subtitle={t('settings.subtitle')} /></View>

        {/* Appearance (Theme) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedFg }]}>{t('settings.appearance').toUpperCase()}</Text>
          <ThemePicker />
        </View>

        {/* Night mode */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedFg }]}>{t('settings.nightMode').toUpperCase()}</Text>
          <NightModeSettings />
        </View>

        {/* Language */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedFg }]}>{t('settings.language').toUpperCase()}</Text>
          <Surface style={[styles.cardGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.cardItemRow}>
              <View style={styles.itemTitleRow}>
                <View style={[styles.iconBox, { backgroundColor: colors.primaryMuted }]}>
                  <Languages size={16} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemTitle, { color: colors.foreground }]}>{t('settings.language')}</Text>
                  <Text style={[styles.itemSub, { color: colors.mutedFg }]}>{t('settings.languageDesc')}</Text>
                </View>
              </View>
              <Action
                onPress={toggleLanguage}
                style={[styles.langPill, { backgroundColor: colors.surface3, borderColor: colors.border }]}
              >
                <Text style={[styles.langPillText, { color: colors.foreground }]}>
                  {i18n.language === 'pl' ? 'Polski' : 'English'}
                </Text>
              </Action>
            </View>
          </Surface>
        </View>

        {/* RSVP Reading */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedFg }]}>{t('settings.rsvpReading').toUpperCase()}</Text>
          <Surface style={[styles.cardGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {/* Speed slider */}
            <View style={styles.cardItem}>
              <View style={styles.itemHeader}>
                <View style={styles.itemTitleRow}>
                  <View style={[styles.iconBox, { backgroundColor: colors.primaryMuted }]}>
                    <Gauge size={16} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.itemTitle, { color: colors.foreground }]}>{t('settings.readingSpeed')}</Text>
                    <Text style={[styles.itemSub, { color: colors.mutedFg }]}>{t('settings.readingSpeedDesc')}</Text>
                  </View>
                </View>
                <Text style={[styles.speedVal, { color: colors.primary }]}>
                  {speed} <Text style={[styles.speedUnit, { color: colors.mutedFg }]}>{t('stats.unit.wpm')}</Text>
                </Text>
              </View>
              <Slider
                value={speed}
                minimumValue={100}
                maximumValue={800}
                step={25}
                onSlidingComplete={handleSpeedChange}
                minimumTrackTintColor={colors.primary}
                maximumTrackTintColor={colors.surface3}
                thumbTintColor={colors.primary}
                style={styles.slider}
              />
              <View style={styles.sliderLabels}>
                <Text style={[styles.sliderMinMax, { color: colors.subtleFg }]}>100 {t('stats.unit.wpm')}</Text>
                <Text style={[styles.sliderMinMax, { color: colors.subtleFg }]}>800 {t('stats.unit.wpm')}</Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            {/* Fixation toggle */}
            <View style={styles.cardItemRow}>
              <View style={styles.itemTitleRow}>
                <View style={[styles.iconBox, { backgroundColor: colors.primaryMuted }]}>
                  <Eye size={16} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemTitle, { color: colors.foreground }]}>{t('settings.fixationPoint')}</Text>
                  <Text style={[styles.itemSub, { color: colors.mutedFg }]}>{t('settings.fixationPointDesc')}</Text>
                </View>
              </View>
              <Switch
                value={showFixation}
                onValueChange={handleFixationToggle}
                trackColor={{ false: colors.surface3, true: colors.primary }}
                thumbColor={isDark ? colors.foreground : colors.surface}
              />
            </View>
          </Surface>
        </View>

        {/* O aplikacji */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.mutedFg }]}>{t('settings.about').toUpperCase()}</Text>
          <Surface style={[styles.cardGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.cardItemRow}>
              <View style={styles.itemTitleRow}>
                <View style={[styles.iconBox, { backgroundColor: colors.surface3 }]}>
                  <Info size={16} color={colors.mutedFg} />
                </View>
                <Text style={[styles.itemTitle, { color: colors.foreground }]}>{t('settings.version')}</Text>
              </View>
              <Text style={[styles.infoValue, { color: colors.mutedFg }]}>{Constants.expoConfig?.version ?? appConfig.expo.version}</Text>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <View style={styles.cardItemRow}>
              <View style={styles.itemTitleRow}>
                <View style={[styles.iconBox, { backgroundColor: colors.surface3 }]}>
                  <Zap size={16} color={colors.mutedFg} />
                </View>
                <Text style={[styles.itemTitle, { color: colors.foreground }]}>{t('settings.technology')}</Text>
              </View>
              <Text style={[styles.infoValue, { color: colors.mutedFg }]}>RSVP (React Native)</Text>
            </View>
          </Surface>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: Design.spacing.lg,
    paddingBottom: 40,
    gap: 20,
  },
  header: {
    paddingTop: 12,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    paddingLeft: 4,
  },
  cardGroup: { borderRadius: 28, borderWidth: 1, overflow: 'hidden' },
  cardItem: { padding: 16 },
  cardItemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 16 },
  itemHeader: { flexWrap: 'wrap', gap: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  itemTitleRow: { flex: 1, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontSize: 15, fontWeight: '600' },
  itemSub: { fontSize: 13, marginTop: 1 },
  speedVal: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  speedUnit: { fontSize: 12, fontWeight: '400' },
  slider: { width: '100%', height: 32 },
  sliderLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  sliderMinMax: { fontSize: 12 },
  divider: { height: 1, width: '100%' },
  langPill: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  langPillText: { fontSize: 15, fontWeight: '600' },
  infoValue: { fontSize: 15 },
});
