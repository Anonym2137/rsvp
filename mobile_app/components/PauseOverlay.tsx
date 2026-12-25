import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, type View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import FadeWhile from './FadeWhile';
import { useTheme } from '../hooks/useTheme';

const HINT_MS = 2500;
const HINT_BOTTOM = 32;

/** Covers the reader while playing: a tap anywhere pauses. */
export default function PauseOverlay({ onPause }: { onPause: () => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [hintHidden, setHintHidden] = useState(false);

  // Keyboard users start from a button that has just been hidden.
  const overlayRef = useRef<View>(null);
  useEffect(() => { if (Platform.OS === 'web') overlayRef.current?.focus(); }, []);

  useEffect(() => {
    const timer = setTimeout(() => setHintHidden(true), HINT_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Pressable
      ref={overlayRef}
      accessibilityRole="button"
      accessibilityLabel={t('reader.pause')}
      onPress={onPause}
      style={[styles.overlay, { paddingBottom: HINT_BOTTOM + insets.bottom }]}
    >
      <FadeWhile hidden={hintHidden}>
        <Text style={[styles.hint, { color: colors.mutedFg }]}>{t('reader.tapToPause')}</Text>
      </FadeWhile>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 50, alignItems: 'center', justifyContent: 'flex-end' },
  hint: { fontSize: 14 },
});
