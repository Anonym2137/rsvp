import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Surface } from '../DesignSystem';
import { useTheme } from '../../hooks/useTheme';
import type { Book } from '../../types';

const MAX_RATING = 5;

/** Rated books, best first. */
export default function RatingsSection({ books }: { books: Book[] }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const rated = books.filter((book) => book.rating > 0).sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title));

  return (
    <View style={styles.section}>
      <Text style={[styles.title, { color: colors.foreground }]}>{t('stats.ratings')}</Text>
      {rated.length === 0 ? (
        <Surface style={styles.empty}>
          <Star size={28} color={colors.mutedFg} style={styles.emptyIcon} />
          <Text style={[styles.emptyText, { color: colors.mutedFg }]}>{t('stats.noRatings')}</Text>
        </Surface>
      ) : rated.map((book) => (
        <View key={book.id} style={[styles.item, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {book.cover ? (
            <Image source={{ uri: book.cover }} style={styles.cover} resizeMode="cover" />
          ) : (
            <View style={[styles.cover, styles.coverFallback, { backgroundColor: colors.surface3 }]}>
              <Text style={[styles.initial, { color: colors.primary }]}>{(book.title || '?').charAt(0).toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.info}>
            <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>{book.title}</Text>
            <Text style={[styles.author, { color: colors.mutedFg }]} numberOfLines={1}>{book.author}</Text>
            <View style={styles.stars} accessible accessibilityLabel={t('accessibility.ratingValue', { value: book.rating, max: MAX_RATING })}>
              {Array.from({ length: MAX_RATING }, (_, i) => (
                <Star key={i} size={16} strokeWidth={2}
                  color={i < book.rating ? colors.accentAmber : colors.border}
                  fill={i < book.rating ? colors.accentAmber : 'transparent'} />
              ))}
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 8, gap: 10 },
  title: { fontSize: 16, fontWeight: '800' },
  empty: { padding: 28, alignItems: 'center' },
  emptyIcon: { opacity: 0.4, marginBottom: 8 },
  emptyText: { fontSize: 14, textAlign: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, borderWidth: 1, padding: 10 },
  cover: { width: 44, height: 64, borderRadius: 8 },
  coverFallback: { alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 30, fontWeight: '900' },
  info: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontSize: 16, fontWeight: '700' },
  author: { fontSize: 13 },
  stars: { flexDirection: 'row', gap: 6 },
});
