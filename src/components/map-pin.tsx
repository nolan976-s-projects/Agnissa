import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/theme/use-theme';

export function Pin() {
  const { colors } = useTheme();
  return (
    <Svg width={34} height={42} viewBox="0 0 34 42">
      <Path
        d="M17 41C9 31 3 24 3 16a14 14 0 0 1 28 0c0 8-6 15-14 25z"
        fill={colors.primary}
        stroke={colors.surface}
        strokeWidth={2}
      />
      <Circle cx={17} cy={16} r={5} fill={colors.onPrimary} />
    </Svg>
  );
}

export interface MapCardProps {
  point: { latitude: number; longitude: number };
  /** Nom du lieu, affiché sur la carte. */
  label: string;
  height?: number;
  /** Faux tant que le point n'est pas choisi : la carte montre la commune, sans repère. */
  placed?: boolean;
  /** Permet de placer le point. Sans elle, la carte est fixe. */
  onChange?: (point: { latitude: number; longitude: number }) => void;
}
