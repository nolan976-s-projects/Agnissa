import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatRating, plural } from '@/domain/format';
import type { IdentityStatus, Mode, Rating } from '@/domain/types';
import { pickPhotos } from '@/hooks/photos';
import { useAction } from '@/hooks/use-action';
import { services, type AccountView } from '@/services';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Avatar } from './avatar';
import { Badge } from './badge';
import { TextField } from './field';
import { Icon } from './icon';
import { IconButton } from './icon-button';
import { Camera, Pencil, Settings, ShieldCheck, Star } from './icons';
import { ReviewRow, ReviewSheet } from './reviews';
import { TabHeader } from './screen';
import { Tap } from './tap';

export const identityLabels: Record<IdentityStatus, string> = {
  unverified: 'Vérifier mon identité',
  pending: 'Vérification en cours',
  verified: 'Identité vérifiée',
  retake: 'Photo à refaire',
};

/** Titre de l'onglet Profil : modifier, puis paramètres. */
export function ProfileHeader({
  editing,
  onEdit,
}: {
  editing?: boolean;
  /** Absent pour un visiteur. */
  onEdit?: () => void;
}) {
  return (
    <TabHeader title="Profil">
      {onEdit &&
        (editing ? (
          <Tap onPress={onEdit} style={styles.done}>
            <AppText variant="strong" color="primary">
              Terminé
            </AppText>
          </Tap>
        ) : (
          <IconButton
            icon={Pencil}
            size={22}
            color="primary"
            label="Modifier mon profil"
            onPress={onEdit}
          />
        ))}
      <IconButton
        icon={Settings}
        size={23}
        color="primary"
        label="Paramètres"
        onPress={() => router.push('/settings')}
      />
    </TabHeader>
  );
}

interface ProfileHeadProps {
  account: AccountView;
  badge?: string;
  rating: Rating;
  editing: boolean;
}

/** Photo, nom, note et identité. */
export function ProfileHead({ account, badge, rating, editing }: ProfileHeadProps) {
  const { colors } = useTheme();
  const { user } = account;
  const save = useAction(services.profile.updateUser);
  const name = user.company?.legalName ?? user.firstName;
  const note = formatRating(rating);
  return (
    <View style={styles.head}>
      <View>
        <Avatar person={{ name, avatar: user.avatar }} size={88} />
        {editing && (
          <IconButton
            icon={Camera}
            size={20}
            color="onPrimary"
            label="Changer ma photo"
            onPress={async () => {
              const [avatar] = await pickPhotos();
              if (avatar) save.mutate({ avatar });
            }}
            style={[
              styles.camera,
              { backgroundColor: colors.primary, borderColor: colors.background },
            ]}
          />
        )}
      </View>
      <View style={styles.who}>
        <View style={styles.name}>
          <AppText variant="h1" style={styles.shrink}>
            {name}
          </AppText>
          {badge && <Badge label={badge} />}
        </View>
        <View style={styles.rating}>
          <Icon icon={Star} size={16} color="primary" filled />
          <AppText>
            {note ? `${note} (${plural(rating.count, 'avis', 'avis')})` : "Pas encore d'avis"}
          </AppText>
        </View>
        {user.company ? (
          <View style={styles.identity}>
            <Icon icon={ShieldCheck} size={18} color="primary" />
            <AppText variant="label" color="primary">
              Entreprise vérifiée
            </AppText>
          </View>
        ) : (
          <Tap onPress={() => router.push('/verify-identity')} style={styles.identity}>
            <Icon icon={ShieldCheck} size={18} color="primary" />
            <AppText variant="label" color="primary">
              {identityLabels[user.identity]}
            </AppText>
          </Tap>
        )}
      </View>
    </View>
  );
}

/** Texte de présentation, modifiable. */
export function Bio({
  value,
  editing,
  onChange,
}: {
  value: string;
  editing: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.part}>
      <AppText variant="h2">À propos de moi</AppText>
      {editing ? (
        <TextField
          hideLabel
          label="À propos de moi"
          placeholder="Présentez-vous en quelques mots"
          multiline
          maxLength={300}
          value={value}
          onChangeText={onChange}
        />
      ) : (
        <AppText color={value ? 'text' : 'secondary'}>
          {value || 'Présentez-vous en quelques mots.'}
        </AppText>
      )}
    </View>
  );
}

/** Section du profil, avec un lien à droite. */
export function ProfileSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: { label: string; hint: string; onPress: () => void };
  children: ReactNode;
}) {
  return (
    <View style={styles.part}>
      <View style={styles.sectionHead}>
        <AppText variant="h2" style={styles.flex}>
          {title}
        </AppText>
        {action && (
          <Tap accessibilityLabel={action.hint} onPress={action.onPress} style={styles.action}>
            <AppText variant="label" color="primary">
              {action.label}
            </AppText>
          </Tap>
        )}
      </View>
      {children}
    </View>
  );
}

/** Avis reçus dans un mode. */
export function MyReviews({ me, mode }: { me: string; mode: Mode }) {
  const { data } = useQuery({
    queryKey: ['reviews', me, mode],
    queryFn: () => services.profile.reviews(mode),
  });
  const [open, setOpen] = useState(false);
  if (!data) return null;
  return (
    <ProfileSection
      title="Avis reçus"
      action={
        data.length > 2
          ? { label: 'Voir tout', hint: 'Voir tous les avis', onPress: () => setOpen(true) }
          : undefined
      }
    >
      {data.length > 0 ? (
        <View style={styles.bleed}>
          <ReviewRow reviews={data} />
        </View>
      ) : (
        <AppText color="secondary">Vos avis apparaîtront après votre première prestation.</AppText>
      )}
      <ReviewSheet reviews={data} open={open} onClose={() => setOpen(false)} />
    </ProfileSection>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  done: { justifyContent: 'center', paddingHorizontal: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  camera: { position: 'absolute', right: -6, bottom: -6, borderRadius: 22, borderWidth: 3 },
  who: { flex: 1, minWidth: 0, gap: 3 },
  name: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  identity: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: -6,
    marginBottom: -12,
  },
  part: { gap: 8 },
  sectionHead: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 },
  action: { justifyContent: 'center' },
  bleed: { marginHorizontal: -20 },
});
