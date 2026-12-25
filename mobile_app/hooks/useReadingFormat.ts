import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const HOUR = 3600;

/** Times, numbers and dates in the app's language. */
export function useReadingFormat() {
  const { t, i18n } = useTranslation();
  return useMemo(() => {
    const locale = i18n.language;
    const formats = new Map<string, Intl.DateTimeFormat>();
    // Kept, because creating a format is slow and scrubbing asks for many dates.
    const dateFormat = (options: Intl.DateTimeFormatOptions) => {
      const key = JSON.stringify(options);
      const format = formats.get(key) ?? new Intl.DateTimeFormat(locale, options);
      formats.set(key, format);
      return format;
    };
    const number = (value: number) => value.toLocaleString(locale);

    /** [number, unit] pairs, so a headline can show the units smaller. */
    const durationParts = (seconds: number): [string, string][] => {
      const minutes = Math.round(seconds / 60);
      if (minutes === 0) return [[seconds > 0 ? '<1' : '0', t('stats.unit.min')]];
      const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
      return [
        ...(hours > 0 ? [[number(hours), t('stats.unit.h')] as [string, string]] : []),
        ...(rest > 0 ? [[number(rest), t('stats.unit.min')] as [string, string]] : []),
      ];
    };
    return {
      number,
      durationParts,
      duration: (seconds: number) => durationParts(seconds).map((part) => part.join(' ')).join(' '),
      /** Every tick of one axis uses the same unit. */
      timeTick: (seconds: number, step: number) => {
        if (seconds === 0) return '0';
        return step % HOUR === 0
          ? `${number(seconds / HOUR)} ${t('stats.unit.h')}`
          : `${number(seconds / 60)} ${t('stats.unit.min')}`;
      },
      days: (count: number) => `${number(count)} ${t(count === 1 ? 'stats.unit.day' : 'stats.unit.days')}`,
      date: (date: Date, options: Intl.DateTimeFormatOptions) => dateFormat(options).format(date),
    };
  }, [t, i18n.language]);
}
