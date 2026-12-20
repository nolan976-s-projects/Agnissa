import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';
import { ChevronLeft } from './icons';
import { goBack } from './screen';

interface FloatingHeaderProps {
  title: string;
  /** Vrai quand la photo est passée : le titre apparaît sur un fond plein. */
  solid: boolean;
  /** Boutons de droite. */
  children?: ReactNode;
}

/** Retour et actions posés sur la grande photo d'une page de détail. */
export function FloatingHeader({ title, solid, children }: FloatingHeaderProps) {
  const { colors } = useTheme();
  const { top } = useSafeAreaInsets();
  const pill = { backgroundColor: colors.surface, borderColor: colors.line };
  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.bar,
          { paddingTop: top + 6 },
          solid && { backgroundColor: colors.background, borderBottomColor: colors.line },
        ]}
      >
        <View style={[styles.pill, pill]}>
          <IconButton icon={ChevronLeft} label="Retour" onPress={goBack} />
        </View>
        <AppText variant="strong" center numberOfLines={1} style={styles.title}>
          {solid ? title : ''}
        </AppText>
        {children && <View style={[styles.pill, pill]}>{children}</View>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 3, pointerEvents: 'box-none' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    pointerEvents: 'box-none',
  },
  pill: { flexDirection: 'row', borderRadius: 23, borderWidth: 1 },
  title: { flex: 1 },
});
