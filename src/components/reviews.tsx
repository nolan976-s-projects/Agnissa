import { StyleSheet, View } from 'react-native';

import type { ReviewView } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Avatar } from './avatar';
import { Icon } from './icon';
import { Star } from './icons';
import { Sheet } from './sheet';
import { SnapRow } from './snap-row';

const WIDTH = 272;

function ReviewBody({ review }: { review: ReviewView }) {
  return (
    <>
      <View style={styles.head}>
        <Avatar person={review.author} size={40} />
        <AppText variant="strong" style={styles.flex}>
          {review.author.name}
        </AppText>
        <View style={styles.note} accessible accessibilityLabel={`${review.rating} sur 5`}>
          <Icon icon={Star} size={16} color="primary" filled />
          <AppText variant="strong" color="primary">
            {review.rating}
          </AppText>
        </View>
      </View>
      <AppText>{review.comment}</AppText>
    </>
  );
}

/** Avis en rangée qui défile. */
export function ReviewRow({ reviews }: { reviews: ReviewView[] }) {
  const { colors } = useTheme();
  return (
    <SnapRow itemWidth={WIDTH}>
      {reviews.map((review) => (
        <View key={review.id} style={[styles.card, { backgroundColor: colors.fill }]}>
          <ReviewBody review={review} />
        </View>
      ))}
    </SnapRow>
  );
}

/** Tous les avis, dans un panneau. */
export function ReviewSheet({
  reviews,
  open,
  onClose,
}: {
  reviews: ReviewView[];
  open: boolean;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Sheet open={open} onClose={onClose} title="Avis reçus">
      <View>
        {reviews.map((review, i) => (
          <View
            key={review.id}
            style={[styles.line, i > 0 && { borderTopWidth: 1, borderTopColor: colors.line }]}
          >
            <ReviewBody review={review} />
          </View>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { width: WIDTH, gap: 10, padding: 16, borderRadius: radius.card },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  line: { gap: 8, paddingVertical: 14 },
});
