import { StyleSheet, View } from 'react-native';

import { ratingLabel } from '@/domain/format';
import type { Rating } from '@/domain/types';
import type { ColorName } from '@/theme/tokens';

import { AppText } from './app-text';
import { Icon } from './icon';
import { IconButton } from './icon-button';
import { Star } from './icons';

/** « ★ 4,9 (41 avis) », ou « Pas encore d'avis » */
export function RatingLine({ rating, color = 'text' }: { rating: Rating; color?: ColorName }) {
  return (
    <View style={styles.line}>
      {rating.count > 0 && <Icon icon={Star} size={17} color={color} filled />}
      <AppText variant="label" color={color}>
        {ratingLabel(rating)}
      </AppText>
    </View>
  );
}

/** Note donnée dans un avis. */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <View style={styles.stars} accessible accessibilityLabel={`${value} étoiles sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon
          key={n}
          icon={Star}
          size={size}
          color={n <= value ? 'primary' : 'disabled'}
          filled={n <= value}
        />
      ))}
    </View>
  );
}

/** Choix d'une note de 1 à 5. */
export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <View style={styles.input} accessibilityRole="radiogroup" accessibilityLabel="Note">
      {[1, 2, 3, 4, 5].map((n) => (
        <IconButton
          key={n}
          icon={Star}
          size={40}
          color={n <= value ? 'primary' : 'border'}
          filled={n <= value}
          selected={n === value}
          label={n === 1 ? '1 étoile' : `${n} étoiles`}
          onPress={() => onChange(n)}
          style={styles.big}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stars: { flexDirection: 'row', gap: 2 },
  input: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  big: { width: 56, height: 56 },
});
