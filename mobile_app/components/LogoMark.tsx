import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../hooks/useTheme';

/** The logo without its background; same shapes as assets/logo/icon.svg. */
export default function LogoMark({ size }: { size: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="192 192 640 640">
      <Path fill={colors.primary} d="M464 372C400 316 312 292 216 296a24 24 0 0 0-24 24V672a24 24 0 0 0 24 24C312 692 400 716 464 772Z" />
      <Path fill={colors.primary} d="M560 372C624 316 712 292 808 296a24 24 0 0 1 24 24V672a24 24 0 0 1-24 24C712 692 624 716 560 772Z" />
      <Path stroke={colors.accentEmerald} strokeWidth={48} strokeLinecap="round" d="M512 232V792" />
    </Svg>
  );
}
