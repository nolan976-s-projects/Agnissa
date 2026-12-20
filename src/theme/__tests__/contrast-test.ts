import { palettes, type ColorName } from '../tokens';

const channel = (hex: string, at: number) => {
  const value = parseInt(hex.slice(at, at + 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex: string) =>
  0.2126 * channel(hex, 1) + 0.7152 * channel(hex, 3) + 0.0722 * channel(hex, 5);
const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

/** Couples texte et fond utilisés dans l'app. */
const pairs: [ColorName, ColorName][] = [
  ['onPrimary', 'primary'],
  ['onAccent', 'accent'],
  ['onAccentSoft', 'accent'],
  ['onAccent', 'accentStrong'],
  ['onAccentSoft', 'accentStrong'],
  ['onAccent', 'danger'],
  ['onAccent', 'counter'],
  ['dangerText', 'dangerSoft'],
  ...(['background', 'surface', 'fill', 'soft'] as const).flatMap((ground) =>
    (['text', 'primary', 'secondary'] as const).map((ink): [ColorName, ColorName] => [ink, ground]),
  ),
  ['dangerText', 'background'],
  ['dangerText', 'surface'],
  ['successText', 'background'],
  ['successText', 'surface'],
];

describe.each(Object.entries(palettes))('thème %s', (_, colors) => {
  it.each(pairs)('%s sur %s reste lisible', (ink, ground) => {
    expect(contrast(colors[ink], colors[ground])).toBeGreaterThanOrEqual(4.5);
  });
});
