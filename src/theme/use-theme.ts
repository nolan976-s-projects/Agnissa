import { useColorScheme } from 'react-native';

import { usePreferences } from '@/state/preferences';

import { palettes, type Colors } from './tokens';

export interface Theme {
  colors: Colors;
  dark: boolean;
}

/** Suit le système, sauf si un mode est choisi dans Paramètres. */
export function useTheme(): Theme {
  const system = useColorScheme();
  const appearance = usePreferences((s) => s.appearance);
  const dark = (appearance === 'system' ? system : appearance) === 'dark';
  return { colors: dark ? palettes.dark : palettes.light, dark };
}
