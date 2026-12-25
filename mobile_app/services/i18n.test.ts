const storage = new Map<string, string>();

jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => storage.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => { storage.set(key, value); }),
  },
}));

const load = () => {
  let loaded!: typeof import('./i18n');
  jest.isolateModules(() => { loaded = require('./i18n'); });
  return loaded;
};

beforeEach(() => storage.clear());

describe('i18n startup', () => {
  // Screens render straight away. useTranslation uses fewer hooks while there is
  // no i18n, so a later start crashes the app on the next render.
  it('is ready as soon as it is imported', () => {
    const { default: i18n } = load();
    expect(i18n.isInitialized).toBe(true);
    expect(i18n.t('reader.pause')).toBe('Pause');
  });
  it('switches to the saved language', async () => {
    storage.set('rsvp-mobile-locale', 'pl');
    const { default: i18n, languageReady } = load();
    await languageReady;
    expect(i18n.language).toBe('pl');
  });
  it('ignores an unknown saved language', async () => {
    storage.set('rsvp-mobile-locale', 'xx');
    const { default: i18n, languageReady } = load();
    await languageReady;
    expect(i18n.language).toBe('en');
  });
  it('remembers a language the user picks', async () => {
    const { default: i18n, languageReady } = load();
    await languageReady;
    expect(storage.has('rsvp-mobile-locale')).toBe(false);
    await i18n.changeLanguage('pl');
    expect(storage.get('rsvp-mobile-locale')).toBe('pl');
  });
});
