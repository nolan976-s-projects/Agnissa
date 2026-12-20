import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { formatSeconds, formatStamp } from '@/domain/format';
import type { Message, Mode } from '@/domain/types';
import { useAccount } from '@/hooks/use-account';
import { useList } from '@/hooks/use-list';
import { services, type ConversationView } from '@/services';
import { GUTTER } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Avatar } from './avatar';
import { ListStates } from './states';
import { Tap } from './tap';

const preview = (message: Message, mine: boolean) =>
  `${mine ? 'Vous : ' : ''}${
    message.voice ? `Message vocal, ${formatSeconds(message.voice.seconds)}` : message.text
  }`;

function ConversationRow({
  conversation: { booking, last, unread },
  me,
  first,
}: {
  conversation: ConversationView;
  me?: string;
  first: boolean;
}) {
  const { colors } = useTheme();
  const { other, listing } = booking;
  const text = preview(last, last.senderId !== undefined && last.senderId === me);
  const stamp = formatStamp(last.createdAt);
  return (
    <Tap
      accessibilityLabel={[other.name, listing.title, text, stamp, unread && 'Non lu']
        .filter(Boolean)
        .join(', ')}
      onPress={() => router.push({ pathname: '/conversation/[id]', params: { id: booking.id } })}
      style={[styles.row, !first && { borderTopWidth: 1, borderTopColor: colors.line }]}
    >
      <Avatar person={other} size={56} />
      <View style={styles.texts}>
        <View style={styles.line}>
          <AppText variant="strong" numberOfLines={1} style={styles.flex}>
            {other.name}
          </AppText>
          <AppText variant="small" color="secondary">
            {stamp}
          </AppText>
        </View>
        <AppText variant="secondary" color="secondary" numberOfLines={1}>
          {listing.title}
        </AppText>
        <View style={[styles.line, styles.last]}>
          <AppText numberOfLines={1} style={[styles.flex, unread && styles.unread]}>
            {text}
          </AppText>
          {unread && <View style={[styles.dot, { backgroundColor: colors.dot }]} />}
        </View>
      </View>
    </Tap>
  );
}

/** Conversations d'un mode. Elles s'ouvrent après le paiement. */
export function Conversations({ mode }: { mode: Mode }) {
  const me = useAccount()?.user.id;
  const query = useList('messages', [mode], () => services.messages.conversations(mode));
  return (
    <ListStates
      query={query}
      errorTitle="Impossible d'afficher les messages"
      offlineText="Voici les messages de votre dernière visite."
      empty={
        mode === 'jobber'
          ? {
              title: 'Pas encore de message',
              body: "La discussion s'ouvre quand une personne vous choisit et paie. Votre argent est alors gardé.",
              actions: [{ title: 'Voir les annonces', onPress: () => router.navigate('/jobber') }],
            }
          : {
              title: 'Pas encore de message',
              body: "La discussion s'ouvre avec un jobber dès que vous l'avez choisi et payé.",
              actions: [
                {
                  title: 'Parcourir les profils',
                  onPress: () => router.navigate('/prestataire/find'),
                },
              ],
            }
      }
    >
      {(items) => (
        <View style={styles.list}>
          {items.map((conversation, i) => (
            <ConversationRow
              key={conversation.booking.id}
              conversation={conversation}
              me={me}
              first={i === 0}
            />
          ))}
        </View>
      )}
    </ListStates>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: GUTTER },
  row: {
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  texts: { flex: 1, minWidth: 0, gap: 1 },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  last: { alignItems: 'center' },
  flex: { flex: 1, minWidth: 0 },
  unread: { fontWeight: '600' },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
