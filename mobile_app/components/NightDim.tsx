import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../hooks/useTheme';

/**
 * Darkens everything beside it in night mode without blocking touches.
 * Sheets and modals draw above the screens, so each needs its own.
 */
export default function NightDim({ style }: { style?: StyleProp<ViewStyle> }) {
  const { night, nightActive } = useTheme();
  if (!nightActive || night.dim === 0) return null;
  return <View style={[styles.layer, style, { opacity: night.dim }]} />;
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, backgroundColor: '#000000', zIndex: 200, pointerEvents: 'none' },
});
