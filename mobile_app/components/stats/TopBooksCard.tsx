import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Surface } from '../DesignSystem';
import { useReadingFormat } from '../../hooks/useReadingFormat';
import { useTheme } from '../../hooks/useTheme';
import type { BookTime } from '../../utils/readingStats';

export default function TopBooksCard({ books }: { books: BookTime[] }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const format = useReadingFormat();
  if (books.length === 0) return null;
  return (
    <Surface style={styles.card}>
      <Text style={[styles.title, { color: colors.foreground }]}>{t('stats.topBooks')}</Text>
      {books.map((book) => (
        <View key={book.id ?? 'removed'} style={styles.book} accessible>
          <View style={styles.row}>
            <Text numberOfLines={1} style={[styles.name, { color: book.id === null ? colors.mutedFg : colors.foreground }]}>
              {book.title ?? t('stats.removedBooks')}
            </Text>
            <Text style={[styles.time, { color: colors.mutedFg }]}>{format.duration(book.seconds)}</Text>
          </View>
          <View style={[styles.bar, {
            width: `${Math.max(2, (book.seconds / books[0].seconds) * 100)}%`,
            backgroundColor: book.id === null ? colors.subtleFg : colors.primary,
          }]} />
        </View>
      ))}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 16 },
  title: { fontSize: 16, fontWeight: '800' },
  book: { gap: 6 },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  name: { flex: 1, fontSize: 15, fontWeight: '600' },
  time: { fontSize: 14, fontVariant: ['tabular-nums'] },
  bar: { height: 8, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
});
