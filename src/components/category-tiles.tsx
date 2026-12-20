import { StyleSheet, View } from 'react-native';

import { CATEGORIES } from '@/domain/categories';
import type { CategoryId, ImageRef } from '@/domain/types';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Photo } from './avatar';
import { Icon } from './icon';
import { Check } from './icons';
import { Tap } from './tap';

/** Photo d'illustration de chaque catégorie. « Autre chose » n'en a pas. */
const photos: Record<CategoryId, ImageRef | null> = {
  cleaning: 'living-room',
  garden: 'garden',
  hair: 'braids',
  handywork: 'wardrobe',
  moving: 'boxes',
  other: null,
};

interface CategoryTilesProps {
  selected?: CategoryId | null;
  onPress: (id: CategoryId) => void;
}

/** Les services en tuiles, sur deux colonnes. */
export function CategoryTiles({ selected, onPress }: CategoryTilesProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.tiles}>
      {CATEGORIES.map(({ id, name }) => {
        const photo = photos[id];
        const active = id === selected;
        return (
          <Tap
            key={id}
            accessibilityState={{ selected: active }}
            onPress={() => onPress(id)}
            style={[
              styles.tile,
              {
                backgroundColor: active ? colors.soft : colors.fill,
                borderColor: active ? colors.primary : 'transparent',
              },
            ]}
          >
            {photo && <Photo photo={photo} style={styles.photo} />}
            {active && (
              <View style={[styles.check, { backgroundColor: colors.primary }]}>
                <Icon icon={Check} size={16} color="onPrimary" />
              </View>
            )}
            <AppText variant="strong" style={styles.label}>
              {id === 'other' ? 'Autre chose' : name}
            </AppText>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: {
    flexBasis: '46%',
    flexGrow: 1,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderRadius: radius.card,
  },
  photo: { height: 92 },
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 16, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12 },
});
