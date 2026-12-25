import { useCallback } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

/** Loads when the screen gets focus and when the app returns to it, because
 * "today" may be another day by then. */
export function useFreshData(load: () => Promise<void>) {
  useFocusEffect(useCallback(() => {
    void load();
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') void load(); });
    return () => subscription.remove();
  }, [load]));
}
