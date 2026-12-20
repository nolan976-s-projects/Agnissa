const light = {
  primary: '#0B2C5F',
  onPrimary: '#FFFFFF',
  accent: '#0B2C5F',
  onAccent: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  fill: '#F4F7FC',
  soft: '#DCE7F5',
  text: '#0D1D33',
  secondary: '#55657D',
  line: '#E3E9F2',
  disabled: '#A3B0C4',
  border: '#C6D3E6',
  success: '#1B7A4B',
  successText: '#1B7A4B',
  danger: '#B3261E',
  dangerText: '#B3261E',
  dangerSoft: '#FCEEEC',
  overlay: 'rgba(13,29,51,0.45)',
  glass: 'rgba(255,255,255,0.58)',
  glassOpaque: '#FFFFFF',
  tabActive: 'rgba(11,44,95,0.1)',
  dot: '#EE6200',
  counter: '#B84600',
  onAccentSoft: '#DCE7F5',
  /** Texte posé sur un fond `onAccent` : identique dans les deux thèmes. */
  accentStrong: '#0B2C5F',
};

export type Colors = typeof light;
export type ColorName = keyof Colors;

const dark: Colors = {
  primary: '#A9C7F7',
  onPrimary: '#0A1730',
  accent: '#1F4B93',
  onAccent: '#FFFFFF',
  background: '#0A1424',
  surface: '#101D33',
  fill: '#16253E',
  soft: '#223A60',
  text: '#EEF3FA',
  secondary: '#A5B5CC',
  line: '#22324C',
  disabled: '#5C6F8C',
  border: '#46608A',
  success: '#2B8F5C',
  successText: '#6FD3A0',
  danger: '#C63D33',
  dangerText: '#FF9C92',
  dangerSoft: '#33181F',
  overlay: 'rgba(0,0,0,0.6)',
  glass: 'rgba(22,37,62,0.62)',
  glassOpaque: '#16253E',
  tabActive: 'rgba(169,199,247,0.18)',
  dot: '#EE6200',
  counter: '#B84600',
  onAccentSoft: '#DCE7F5',
  accentStrong: '#0B2C5F',
};

export const palettes = { light, dark };

/** Les cartes suivent la maquette (20), qui fait foi pour le visuel. */
export const radius = { small: 8, inner: 10, control: 14, card: 20, bar: 32, round: 999 };

/** Marge latérale des écrans. */
export const GUTTER = 20;

/** Durées reprises de la maquette, en millisecondes. */
export const duration = { press: 120, fade: 180, sheet: 240, screen: 280, expand: 360 };
