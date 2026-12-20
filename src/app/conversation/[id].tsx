import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Avatar, Photo } from '@/components/avatar';
import { Button } from '@/components/button';
import { Call } from '@/components/call';
import { IconButton } from '@/components/icon-button';
import { ChevronLeft, Phone } from '@/components/icons';
import { ContactBan } from '@/components/legal-warning';
import { MessageBubble } from '@/components/message-bubble';
import { MessageInput } from '@/components/message-input';
import { goBack, Screen } from '@/components/screen';
import { PageStates } from '@/components/states';
import { Tap } from '@/components/tap';
import { formatDate, formatLongDay, formatWhen, formatWhenInline, ofName } from '@/domain/format';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { services, type BookingView } from '@/services';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function statusOf({ status, role, listing, releasedAt }: BookingView): string {
  switch (status) {
    case 'paid':
      return role === 'jobber'
        ? `Payé, ${formatWhenInline(listing.startsAt)}`
        : formatWhen(listing.startsAt);
    case 'done':
      return role === 'jobber' ? 'En attente de validation' : 'Travail terminé, à valider';
    case 'disputed':
      return 'Problème signalé, argent gardé';
    case 'validated':
    case 'released':
      return `Terminé le ${formatDate(releasedAt ?? listing.startsAt)}`;
    case 'cancelled':
      return 'Annulée';
  }
}

/** Rappel de la prestation, avec ce qu'il y a à faire. */
function BookingBanner({ booking }: { booking: BookingView }) {
  const { colors } = useTheme();
  const { id, listing, role, status } = booking;
  const toValidate = role === 'prestataire' && status === 'done';
  const open = () => {
    if (toValidate) router.push({ pathname: '/prestataire/validate/[id]', params: { id } });
    else if (role === 'jobber') {
      router.push({ pathname: '/jobber/booking/[id]', params: { id } });
    } else router.push({ pathname: '/prestataire/booking/[id]', params: { id } });
  };
  return (
    <View style={[styles.banner, { borderColor: colors.line }]}>
      <Photo photo={listing.photos[0]} style={styles.photo} />
      <View style={styles.flex}>
        <AppText variant="label" numberOfLines={1}>
          {listing.title}
        </AppText>
        <AppText
          variant="small"
          color={toValidate ? 'primary' : 'secondary'}
          accessibilityLiveRegion="polite"
        >
          {statusOf(booking)}
        </AppText>
      </View>
      <Button
        small
        variant={toValidate ? 'primary' : 'secondary'}
        title={toValidate ? 'Valider' : 'Voir'}
        onPress={open}
      />
    </View>
  );
}

export default function Conversation() {
  const { top } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const me = useAccount()?.user.id;
  const booking = useQuery({ queryKey: ['booking', id], queryFn: () => services.bookings.get(id) });
  const messages = useQuery({
    queryKey: ['conversation', id],
    queryFn: () => services.messages.list(id),
  });
  const [calling, setCalling] = useState(false);
  const sendText = useAction((text: string) => services.messages.sendText(id, text));
  const sendVoice = useAction((voice: { uri: string; seconds: number }) =>
    services.messages.sendVoice(id, voice),
  );

  const count = messages.data?.length ?? 0;
  useEffect(() => {
    if (count > 0) services.messages.markRead(id);
  }, [id, count]);

  if (!booking.data || !messages.data) {
    return (
      <Screen title="Messages">
        <PageStates
          query={booking.isError ? booking : messages}
          errorTitle="Impossible d'afficher la conversation"
        />
      </Screen>
    );
  }
  const { other, role, status, listing } = booking.data;
  const answered = messages.data.some((m) => m.senderId === me);
  const weekday = formatLongDay(listing.startsAt).split(' ')[0].toLowerCase();
  const quickReplies =
    status !== 'paid' || answered
      ? []
      : role === 'jobber'
        ? [`C'est noté, à ${weekday}.`]
        : ['Je serai sur place', 'Sonnez en arrivant'];
  const waiting = messages.data.at(-1)?.senderId === me;
  return (
    <Screen
      scroll={false}
      header={
        <View style={[styles.header, { paddingTop: top + 4 }]}>
          <IconButton icon={ChevronLeft} size={26} label="Retour" onPress={goBack} />
          <Tap
            accessibilityLabel={`Voir le profil ${ofName(other.name)}`}
            onPress={() => router.push({ pathname: '/person/[id]', params: { id: other.id } })}
            style={styles.person}
          >
            <Avatar person={other} size={40} />
            <AppText variant="h2" numberOfLines={1} style={styles.flex}>
              {other.name}
            </AppText>
          </Tap>
          <IconButton
            icon={Phone}
            color="primary"
            label={`Appeler ${other.name}`}
            onPress={() => setCalling(true)}
          />
        </View>
      }
      footer={
        <MessageInput
          quickReplies={quickReplies}
          onText={sendText.mutate}
          onVoice={sendVoice.mutate}
        />
      }
    >
      <BookingBanner booking={booking.data} />
      {/* Liste inversée : le dernier message reste visible, même quand le clavier s'ouvre. */}
      <FlatList
        inverted
        data={[...messages.data].reverse()}
        keyExtractor={(message) => message.id}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            mine={item.senderId !== undefined && item.senderId === me}
          />
        )}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerStyle={styles.messages}
        ListFooterComponent={<ContactBan />}
        ListFooterComponentStyle={styles.ban}
        ListHeaderComponent={
          waiting ? (
            <AppText variant="small" color="secondary" style={styles.sent}>
              Envoyé
            </AppText>
          ) : undefined
        }
      />
      <Call person={other} open={calling} onClose={() => setCalling(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 8,
    paddingRight: 12,
    paddingBottom: 8,
  },
  person: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: GUTTER,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  photo: { width: 48, height: 48, borderRadius: radius.small },
  // Dans une liste inversée, la fin est en haut.
  messages: { flexGrow: 1, justifyContent: 'flex-end', gap: 8, padding: GUTTER },
  ban: { marginBottom: 8 },
  sent: { alignSelf: 'flex-end' },
});
