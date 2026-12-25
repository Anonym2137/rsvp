/**
 * RsvpWord — displays a single word with the ORP letter highlighted.
 * The ORP letter always sits in the horizontal centre, under the guide line.
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import type { FormattedWord } from '../types';
import { useTheme } from '../hooks/useTheme';
import { fitWord, isRightToLeft, LETTER_SPACING } from '../utils/rsvpLayout';

interface Props {
  word: FormattedWord;
  fontSize?: number;
}

const MAX_FONT_SCALE = 1.5;

export default function RsvpWord({ word, fontSize = 28 }: Props) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);

  // The system font scale is applied here, so the fitted size is the size on screen.
  const { size, wraps } = fitWord(word, width, fontSize * Math.min(fontScale, MAX_FONT_SCALE));
  const text = `${word.part1}${word.focus}${word.part2}`;
  const letterSpacing = size * LETTER_SPACING;
  const textStyle = [styles.base, { fontSize: size, letterSpacing, color: colors.foreground }];
  const focusStyle = { color: colors.accentEmerald, fontWeight: '900' as const };

  return (
    <View
      style={styles.row}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={text}
    >
      {wraps || !word.focus || isRightToLeft(text) ? (
        <Text allowFontScaling={false} style={[textStyle, styles.whole]}>
          {word.part1}
          <Text style={focusStyle}>{word.focus}</Text>
          {word.part2}
        </Text>
      ) : (
        <>
          <Text allowFontScaling={false} numberOfLines={1} ellipsizeMode="clip" style={[textStyle, styles.before]}>
            {word.part1}
          </Text>
          <Text allowFontScaling={false} style={[textStyle, focusStyle, { letterSpacing: 0, marginHorizontal: letterSpacing / 2 }]}>
            {word.focus}
          </Text>
          <Text allowFontScaling={false} numberOfLines={1} ellipsizeMode="clip" style={[textStyle, styles.after]}>
            {word.part2}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  base: {
    fontFamily: 'SpaceMono',
    fontWeight: '700',
  },
  whole: {
    flex: 1,
    minWidth: 0,
    textAlign: 'center',
  },
  // Equal flexible sides keep the focus letter centred for every word.
  before: {
    flex: 1,
    textAlign: 'right',
  },
  after: {
    flex: 1,
    textAlign: 'left',
  },
});
