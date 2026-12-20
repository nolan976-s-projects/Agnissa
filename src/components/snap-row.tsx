import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';

import { GUTTER } from '@/theme/tokens';

interface SnapRowProps {
  /** Largeur d'une carte : la rangée s'arrête au début d'une carte. */
  itemWidth: number;
  children: ReactNode;
}

/** Rangée horizontale qui s'accroche aux cartes. */
export function SnapRow({ itemWidth, children }: SnapRowProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={itemWidth + 12}
      decelerationRate="fast"
      contentContainerStyle={{ gap: 12, paddingHorizontal: GUTTER, paddingVertical: 4 }}
    >
      {children}
    </ScrollView>
  );
}
