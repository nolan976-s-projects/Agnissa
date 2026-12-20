import { useQueryClient } from '@tanstack/react-query';
import { router, type Href } from 'expo-router';
import { useState } from 'react';

import { formatAgo } from '@/domain/format';
import type { AppNotification, Mode, NotificationTarget } from '@/domain/types';
import { useList } from '@/hooks/use-list';
import { services } from '@/services';
import { useSession } from '@/state/session';

import { IconButton } from './icon-button';
import { Bell } from './icons';
import { Row } from './row';
import { Sheet } from './sheet';
import { ListStates, RowsSkeleton } from './states';

function hrefOf(target: NotificationTarget, mode: Mode): Href {
  switch (target.screen) {
    case 'wallet':
      return '/jobber/wallet';
    case 'profile':
      return mode === 'jobber' ? '/jobber/profile' : '/prestataire/profile';
    case 'candidates':
      return { pathname: '/prestataire/candidates/[id]', params: { id: target.id } };
    case 'validate':
      return { pathname: '/prestataire/validate/[id]', params: { id: target.id } };
    case 'conversation':
      return { pathname: '/conversation/[id]', params: { id: target.id } };
    case 'listing':
      return { pathname: '/jobber/listing/[id]', params: { id: target.id } };
    case 'review':
      return { pathname: '/review/[id]', params: { id: target.id } };
    case 'booking':
      return mode === 'jobber'
        ? { pathname: '/jobber/booking/[id]', params: { id: target.id } }
        : { pathname: '/prestataire/booking/[id]', params: { id: target.id } };
  }
}

/** Cloche et panneau des notifications d'un mode. */
export function NotificationBell({ mode }: { mode: Mode }) {
  const [open, setOpen] = useState(false);
  const signedIn = useSession((s) => s.signedIn);
  const client = useQueryClient();
  const query = useList<AppNotification>('notifications', [mode, signedIn], async () =>
    signedIn ? services.notifications.list(mode) : [],
  );
  const unread = query.items.filter((n) => !n.read).length;
  const close = () => {
    setOpen(false);
    if (signedIn) services.notifications.markAllRead(mode);
  };
  return (
    <>
      <IconButton
        glass
        icon={Bell}
        badge={unread > 0}
        label={unread ? `Notifications, ${unread} non lues` : 'Notifications'}
        onPress={() => {
          client.invalidateQueries({ queryKey: ['notifications'] });
          setOpen(true);
        }}
      />
      <Sheet open={open} onClose={close} title="Notifications">
        <ListStates
          query={query}
          skeleton={<RowsSkeleton count={3} />}
          errorTitle="Impossible d'afficher les notifications"
          offlineText="Voici vos dernières notifications."
          empty={{
            title: 'Rien de nouveau',
            body: 'Vos candidatures, messages et paiements apparaîtront ici.',
          }}
        >
          {(items) =>
            items.map((n, i) => (
              <Row
                key={n.id}
                first={i === 0}
                title={n.title}
                subtitle={n.body}
                note={`${n.read ? '' : 'Nouveau, '}${formatAgo(n.createdAt)}`}
                noteColor={n.read ? 'secondary' : 'primary'}
                onPress={() => {
                  close();
                  router.push(hrefOf(n.target, mode));
                }}
              />
            ))
          }
        </ListStates>
      </Sheet>
    </>
  );
}
