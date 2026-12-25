import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import ScrubLayer from './ScrubLayer';
import { useTheme } from '../../hooks/useTheme';

const AXIS_WIDTH = 50;
const PLOT_HEIGHT = 150;
/** Room for half a tick label and for the ring of a dot at the very top. */
const EDGE = 8;
const LABEL_WIDTH = 60;

export interface Plot {
  /** Width of one slot. */
  band: number;
  x: (index: number) => number;
  y: (value: number) => number;
}

interface Props {
  label: string;
  valueText: string;
  ticks: number[];
  formatTick: (tick: number) => string;
  /** One label per slot; null leaves the slot unlabelled. */
  slotLabels: (string | null)[];
  selected: number | null;
  onSelect: (index: number | null) => void;
  children: (plot: Plot) => React.ReactNode;
}

/** Axes, grid and touch handling shared by the time and speed charts. */
export default function ChartFrame({ label, valueText, ticks, formatTick, slotLabels, selected, onSelect, children }: Props) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const count = slotLabels.length;
  const band = width / count;
  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  const plot: Plot = {
    band,
    x: (index) => band * (index + 0.5),
    y: (value) => EDGE + (1 - (value - low) / (high - low)) * PLOT_HEIGHT,
  };
  const hiddenText = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const, 'aria-hidden': true };

  return (
    <View>
      <View style={styles.row}>
        <View style={styles.axis} {...hiddenText}>
          {ticks.map((tick) => (
            <Text key={tick} numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.tick, { top: plot.y(tick) - 8, color: colors.mutedFg }]}>
              {formatTick(tick)}
            </Text>
          ))}
        </View>
        <View style={styles.plot} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          {width > 0 && (
            <Svg width={width} height={PLOT_HEIGHT + EDGE * 2}>
              {ticks.map((tick, i) => (
                <Line key={tick} x1={0} x2={width} y1={plot.y(tick)} y2={plot.y(tick)}
                  stroke={i === 0 ? colors.border : colors.borderSubtle} strokeWidth={1} />
              ))}
              {children(plot)}
            </Svg>
          )}
          <ScrubLayer label={label} valueText={valueText} count={count} selected={selected} onSelect={onSelect}
            indexAt={(x) => (width > 0 ? Math.min(count - 1, Math.max(0, Math.floor(x / band))) : null)} />
        </View>
      </View>
      <View style={styles.slotLabels} {...hiddenText}>
        {width > 0 && slotLabels.map((text, i) => text !== null && (
          <Text key={i} numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.slotLabel, {
            left: AXIS_WIDTH + plot.x(i) - LABEL_WIDTH / 2,
            color: i === selected ? colors.foreground : colors.mutedFg,
          }]}>
            {text}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  axis: { width: AXIS_WIDTH },
  tick: { userSelect: 'none', position: 'absolute', right: 8, fontSize: 11, lineHeight: 16, fontVariant: ['tabular-nums'] },
  plot: { flex: 1, height: PLOT_HEIGHT + EDGE * 2 },
  slotLabels: { height: 20 },
  slotLabel: { userSelect: 'none', position: 'absolute', top: 2, width: LABEL_WIDTH, textAlign: 'center', fontSize: 11, lineHeight: 16 },
});
