import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import {
  Building,
  FileText,
  Layers,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash,
  User,
} from '@/components/icons';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Segments } from '@/components/segments';
import { Sheet } from '@/components/sheet';
import { TermsSheet } from '@/components/terms-sheet';
import { toast } from '@/components/toast';
import { Toggle } from '@/components/toggle';
import type { ProStatus } from '@/domain/types';
import { openWithAccount, useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { services } from '@/services';
import { usePreferences } from '@/state/preferences';
import { useSession } from '@/state/session';
import { useTheme } from '@/theme/use-theme';

const proLabels: Record<ProStatus, string> = {
  none: 'Passer en professionnel',
  pending: 'Compte pro, vérification en cours',
  approved: 'Compte professionnel',
  retake: 'Compte pro, document à refaire',
};

const notificationLabels = {
  bookings: 'Candidatures et paiements',
  messages: 'Messages',
  listings: 'Nouvelles annonces',
} as const;
const notificationKeys = Object.keys(notificationLabels) as (keyof typeof notificationLabels)[];

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <AppText variant="h2" style={styles.heading}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

/** Ferme le compte et revient à la présentation. */
function leave() {
  useSession.getState().signOut();
  if (router.canDismiss()) router.dismissAll();
  router.replace('/welcome');
}

export default function Settings() {
  const { colors } = useTheme();
  const account = useAccount();
  const mode = useSession((s) => s.mode);
  const { appearance, setAppearance, notifications, toggleNotification } = usePreferences();
  const [panel, setPanel] = useState<'terms' | 'reset' | 'delete' | null>(null);
  const close = () => setPanel(null);
  const reset = useAction(services.demo.reset, {
    onSuccess: () => {
      close();
      toast('La démo est revenue à son point de départ');
    },
  });
  const remove = useAction(services.auth.deleteAccount, {
    onSuccess: () => {
      close();
      leave();
    },
  });
  return (
    <Screen title="Paramètres" contentStyle={styles.content}>
      <Part title="Apparence">
        <Segments
          label="Apparence"
          value={appearance}
          onChange={setAppearance}
          options={[
            { value: 'light', label: 'Clair' },
            { value: 'dark', label: 'Sombre' },
            { value: 'system', label: 'Système' },
          ]}
        />
      </Part>
      <Part title="Notifications">
        {notificationKeys.map((key) => (
          <View key={key} style={[styles.toggle, { borderTopColor: colors.line }]}>
            <Toggle
              label={notificationLabels[key]}
              value={notifications[key]}
              onChange={() => toggleNotification(key)}
            />
          </View>
        ))}
      </Part>
      <Part title="Compte">
        {account ? (
          <>
            {!account.user.company && (
              <Row
                icon={ShieldCheck}
                title="Mon identité"
                onPress={() => router.push('/verify-identity')}
              />
            )}
            {mode === 'jobber' && (
              <Row
                icon={Building}
                title={proLabels[account.jobber.pro]}
                onPress={() => router.push('/jobber/become-pro')}
              />
            )}
          </>
        ) : (
          <Row
            icon={User}
            title="Se connecter ou s'inscrire"
            onPress={() => openWithAccount('page', '/settings')}
          />
        )}
        <Row
          icon={FileText}
          title="Conditions et confidentialité"
          onPress={() => setPanel('terms')}
        />
        {account && (
          <>
            <Row icon={LogOut} title="Me déconnecter" right={null} onPress={leave} />
            <Row
              icon={Trash}
              title="Supprimer mon compte"
              titleColor="dangerText"
              right={null}
              onPress={() => setPanel('delete')}
            />
          </>
        )}
      </Part>
      <Part title="Démo">
        <Row
          icon={RotateCcw}
          title="Réinitialiser la démo"
          right={null}
          onPress={() => setPanel('reset')}
        />
        {__DEV__ && (
          <Row
            icon={Layers}
            title="Galerie des états"
            onPress={() => router.push('/states-gallery')}
          />
        )}
      </Part>
      <TermsSheet open={panel === 'terms'} onClose={close} />
      <Sheet
        open={panel === 'reset'}
        onClose={close}
        title="Réinitialiser la démo ?"
        footer={
          <>
            <Button
              title="Réinitialiser"
              loading={reset.isPending}
              onPress={() => reset.mutate(undefined)}
            />
            <Button variant="secondary" title="Annuler" onPress={close} />
          </>
        }
      >
        <AppText color="secondary">
          Vos annonces, candidatures, messages et paiements d'essai seront effacés. Vous restez
          connecté.
        </AppText>
      </Sheet>
      <Sheet
        open={panel === 'delete'}
        onClose={close}
        title="Supprimer le compte ?"
        footer={
          <>
            <Button title="Garder mon compte" onPress={close} />
            <Button
              variant="danger"
              title="Supprimer définitivement"
              loading={remove.isPending}
              onPress={() => remove.mutate(undefined)}
            />
          </>
        }
      >
        <AppText color="secondary">
          Votre profil, vos annonces et vos messages seront effacés. Retirez d'abord l'argent de
          votre portefeuille.
        </AppText>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 28, paddingTop: 18 },
  heading: { paddingBottom: 8 },
  toggle: { minHeight: 56, justifyContent: 'center', borderTopWidth: 1 },
});
