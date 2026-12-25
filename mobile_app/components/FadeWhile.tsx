import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, type StyleProp, type ViewStyle } from 'react-native';

const FADE_MS = 220;
/** The second tap of a double tap must not hit a control that is still fading in. */
const TOUCH_DELAY_MS = 350;

/**
 * Fades its content out while `hidden`, but keeps its space, so nothing around
 * it moves. Hidden content is out of reach for touch and screen readers.
 */
export default function FadeWhile({ hidden, style, children }: {
  hidden: boolean; style?: StyleProp<ViewStyle>; children: React.ReactNode;
}) {
  const opacity = useRef(new Animated.Value(hidden ? 0 : 1)).current;

  const [touchable, setTouchable] = useState(!hidden);

  useEffect(() => {
    if (hidden) {
      setTouchable(false);
      return;
    }
    const timer = setTimeout(() => setTouchable(true), TOUCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [hidden]);

  useEffect(() => {
    const fade = Animated.timing(opacity, { toValue: hidden ? 0 : 1, duration: FADE_MS, useNativeDriver: true });
    fade.start();
    return () => fade.stop();
  }, [hidden, opacity]);

  return (
    <Animated.View
      style={[style, { opacity, pointerEvents: hidden || !touchable ? 'none' : 'auto' }]}
      // The web would otherwise still reach hidden controls with the Tab key.
      {...(Platform.OS === 'web' ? { inert: hidden } : null)}
      aria-hidden={hidden}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
    >
      {children}
    </Animated.View>
  );
}
