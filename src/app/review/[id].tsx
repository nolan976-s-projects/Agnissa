import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { TextField } from '@/components/field';
import { Screen } from '@/components/screen';
import { StarInput } from '@/components/stars';
import { PageStates } from '@/components/states';
import { Success } from '@/components/success';
import { formatDate, ofName } from '@/domain/format';
import { useAction } from '@/hooks/use-action';
import { services } from '@/services';
import { homeOf } from '@/state/session';

const words = ['Touchez une étoile', 'Très mal', 'Mal', 'Correct', 'Bien', 'Très bien'];

export default function Review() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ['booking', id], queryFn: () => services.bookings.get(id) });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [published, setPublished] = useState(false);
  const publish = useAction(() => services.bookings.review(id, { rating, comment }), {
    onSuccess: () => setPublished(true),
  });
  const booking = query.data;
  if (!booking) {
    return (
      <Screen close title="Votre avis">
        <PageStates query={query} errorTitle="Impossible d'afficher la prestation" />
      </Screen>
    );
  }
  const { other, listing } = booking;
  if (published) {
    return (
      <Success
        title="Avis publié"
        body={`Merci. Il apparaît maintenant sur le profil ${ofName(other.name)}.`}
      >
        <Button title="Terminer" onPress={() => router.dismissTo(homeOf(booking.role))} />
      </Success>
    );
  }
  return (
    <Screen
      close
      title="Votre avis"
      footer={
        <Button
          title={rating ? 'Publier mon avis' : 'Choisissez une note'}
          disabled={!rating}
          loading={publish.isPending}
          onPress={() => publish.mutate(undefined)}
        />
      }
    >
      <View style={styles.center}>
        <Avatar person={other} size={96} />
        <AppText variant="h1" center>
          Comment ça s'est passé avec {other.name} ?
        </AppText>
        <AppText color="secondary" center>
          {listing.title}, {formatDate(listing.startsAt)}
        </AppText>
      </View>
      <View>
        <StarInput
          value={rating}
          onChange={(n) => {
            Haptics.selectionAsync();
            setRating(n);
          }}
        />
        <AppText
          variant="strong"
          center
          color={rating ? 'text' : 'secondary'}
          accessibilityLiveRegion="polite"
        >
          {words[rating]}
        </AppText>
      </View>
      <TextField
        label="Commentaire (facultatif)"
        placeholder="Ce qui s'est bien passé, ou moins bien"
        multiline
        maxLength={400}
        value={comment}
        onChangeText={setComment}
        helper={`Visible sur le profil ${ofName(other.name)}, avec votre prénom.`}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: 8, paddingTop: 8 },
});
