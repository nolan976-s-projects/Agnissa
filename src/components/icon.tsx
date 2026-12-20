import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import type { ColorName } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export interface IconProps {
  icon: LucideIcon;
  size?: number;
  color?: ColorName;
  filled?: boolean;
}

/** Icône décorative : le libellé est porté par le bouton ou le texte voisin. */
export function Icon({ icon: Glyph, size = 24, color = 'text', filled }: IconProps) {
  const { colors } = useTheme();
  return (
    <View aria-hidden>
      <Glyph
        size={size}
        color={colors[color]}
        strokeWidth={1.8}
        fill={filled ? colors[color] : 'none'}
      />
    </View>
  );
}
