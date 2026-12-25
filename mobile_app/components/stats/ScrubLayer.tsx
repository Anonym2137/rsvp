import React, { useRef } from 'react';
import { Platform, StyleSheet, View, type GestureResponderEvent } from 'react-native';

interface Props {
  /** Name and current value for screen readers. */
  label: string;
  valueText: string;
  count: number;
  selected: number | null;
  onSelect: (index: number | null) => void;
  /** The mark at a point of the layer, if there is one. */
  indexAt: (x: number, y: number) => number | null;
}

/** A finger has to move this far sideways before it scrubs instead of scrolling. */
const SCRUB_START = 8;

/**
 * Invisible layer over a chart that picks the mark under the finger: tap to
 * select, tap again to clear, drag sideways to scrub. Screen readers and arrow
 * keys step through the marks.
 *
 * The inner view takes taps and lets the page scroll. The outer one takes over
 * once a finger moves sideways, and then keeps the page still.
 */
export default function ScrubLayer({ label, valueText, count, selected, onSelect, indexAt }: Props) {
  // Android measures locationX from whatever view is under the finger, so only
  // the first touch can tell where this layer is on the page.
  const start = useRef({ pageX: 0, pageY: 0, left: 0, top: 0 });

  const remember = ({ nativeEvent: { pageX, pageY, locationX, locationY } }: GestureResponderEvent) => {
    start.current = { pageX, pageY, left: pageX - locationX, top: pageY - locationY };
    return false;
  };
  const pick = ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) =>
    indexAt(pageX - start.current.left, pageY - start.current.top);
  const movesSideways = ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
    const across = Math.abs(pageX - start.current.pageX);
    return across > SCRUB_START && across > Math.abs(pageY - start.current.pageY);
  };
  const scrub = (event: GestureResponderEvent) => {
    const index = pick(event);
    if (index !== null && index !== selected) onSelect(index);
  };
  const step = (by: 1 | -1) => {
    const next = selected === null ? count - 1 : selected + by;
    onSelect(Math.min(count - 1, Math.max(0, next)));
  };
  const keyboard = Platform.OS === 'web' ? {
    tabIndex: 0 as const,
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    },
  } : null;

  return (
    <View
      style={StyleSheet.absoluteFill}
      onStartShouldSetResponderCapture={remember}
      onMoveShouldSetResponderCapture={movesSideways}
      onResponderGrant={() => true}
      onResponderMove={scrub}
      onResponderTerminationRequest={() => false}
    >
      <View
        {...keyboard}
        style={StyleSheet.absoluteFill}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={selected ?? count - 1}
        aria-valuetext={valueText}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => step(event.nativeEvent.actionName === 'increment' ? 1 : -1)}
        onStartShouldSetResponder={() => true}
        onResponderRelease={(event) => {
          const index = pick(event);
          onSelect(index === selected ? null : index);
        }}
      />
    </View>
  );
}
