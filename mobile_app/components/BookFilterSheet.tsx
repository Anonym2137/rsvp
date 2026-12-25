import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Chip from './Chip';
import { Action, Sheet } from './DesignSystem';
import { useTheme } from '../hooks/useTheme';
import { BOOK_SORTS, RATING_FILTERS, type BookFilters, type RatingFilter } from '../utils/bookFilter';

interface Props {
  visible: boolean;
  filters: BookFilters;
  onChange: (change: Partial<BookFilters>) => void;
  onClose: () => void;
}

export default function BookFilterSheet({ visible, filters, onChange, onClose }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const ratingLabel = (rating: RatingFilter) => {
    if (rating === 'any' || rating === 'none') return t(`library.ratings.${rating}`);
    return rating === 5 ? '5 ★' : `${rating}+ ★`;
  };

  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t('library.sort')}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel={t('library.sort')} style={styles.options}>
          {BOOK_SORTS.map((sort) => (
            <Chip key={sort} label={t(`library.sorts.${sort}`)} selected={filters.sort === sort} onPress={() => onChange({ sort })} />
          ))}
        </View>
        <Text style={[styles.title, styles.next, { color: colors.foreground }]}>{t('library.rating')}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel={t('library.rating')} style={styles.options}>
          {RATING_FILTERS.map((rating) => (
            <Chip key={rating} label={ratingLabel(rating)}
              spokenLabel={typeof rating === 'number' ? t(`library.ratings.spoken${rating}`) : undefined}
              selected={filters.rating === rating} onPress={() => onChange({ rating })} />
          ))}
        </View>
        <Action onPress={onClose} style={[styles.done, { backgroundColor: colors.primary }]}>
          <Text style={[styles.doneLabel, { color: colors.primaryFg }]}>{t('common.done')}</Text>
        </Action>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', paddingTop: 12 },
  title: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  next: { marginTop: 24 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  done: { marginTop: 28, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  doneLabel: { fontSize: 16, fontWeight: '700' },
});
