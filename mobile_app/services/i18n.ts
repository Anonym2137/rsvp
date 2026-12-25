import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from '../locales/en.json';
import pl from '../locales/pl.json';

const LANG_KEY = 'rsvp-mobile-locale';

type Lang = 'en' | 'pl';
const isLang = (value: string | null): value is Lang => value === 'en' || value === 'pl';

const getDeviceLang = (): Lang => {
  const code = Localization.getLocales()[0]?.languageCode ?? 'en';
  return code?.startsWith('pl') ? 'pl' : 'en';
};

// Must finish while this module loads: useTranslation uses fewer hooks until it
// has an instance, so starting later crashes the screens already rendered.
i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    pl: { translation: pl },
  },
  lng: getDeviceLang(),
  fallbackLng: 'en',
  initAsync: false,
  interpolation: { escapeValue: false },
}).catch((e) => console.error('Failed to start translations:', e));

const restoreLanguage = async () => {
  try {
    const saved = await AsyncStorage.getItem(LANG_KEY);
    if (isLang(saved) && saved !== i18n.language) await i18n.changeLanguage(saved);
  } catch (e) {
    console.error('Failed to load the saved language:', e);
  }
  i18n.on('languageChanged', (lng) => {
    AsyncStorage.setItem(LANG_KEY, lng).catch((e) => console.error('Failed to save the language:', e));
  });
};

/** Settles once the saved language is in use. */
export const languageReady = restoreLanguage();

export default i18n;
