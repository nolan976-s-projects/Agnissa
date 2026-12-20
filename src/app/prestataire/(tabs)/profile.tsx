import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { AppText } from '@/components/app-text';
import { ArrowLeftRight, Building, ClipboardList, Heart, MessageCircle } from '@/components/icons';
import { switchMode } from '@/components/mode-switch';
import { Bio, MyReviews, ProfileHead, ProfileHeader } from '@/components/profile-parts';
import { Row } from '@/components/row';
import { TAB_BAR_SPACE } from '@/components/screen';
import { PageStates } from '@/components/states';
import { Icon } from '@/components/icon';
import { canBeJobber } from '@/domain/booking';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { useUnread } from '@/hooks/use-unread';
import { services, type AccountView } from '@/services';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

interface ProfileProps {
  account: AccountView;
  /** Présentation en cours d'écriture. `null` en lecture. */
  bio: string | null;
  onBio: (bio: string) => void;
}

function Profile({ account, bio, onBio }: ProfileProps) {
  const { colors } = useTheme();
  const { user, prestataire } = account;
  const editing = bio !== null;
  const unread = useUnread('prestataire');
  return (
    <>
      <ProfileHead
        account={account}
        badge={user.company ? 'Entreprise' : undefined}
        rating={prestataire.rating}
        editing={editing}
      />
      <Bio value={bio ?? prestataire.bio} editing={editing} onChange={onBio} />
      <View style={[styles.links, { borderBottomColor: colors.line }]}>
        <Row
          icon={ClipboardList}
          title="Mes annonces"
          onPress={() => router.navigate('/prestataire/listings')}
        />
        <Row
          icon={MessageCircle}
          title="Messages"
          value={unread ? `${unread} non lu${unread > 1 ? 's' : ''}` : undefined}
          onPress={() => router.push('/prestataire/messages')}
        />
        <Row
          icon={Heart}
          title="Jobbers favoris"
          onPress={() =>
            router.navigate({ pathname: '/prestataire/find', params: { filter: 'favorites' } })
          }
        />
        {canBeJobber(user) && (
          <Row
            icon={ArrowLeftRight}
            title="Passer en mode jobber"
            onPress={() => switchMode('jobber')}
          />
        )}
      </View>
      {!canBeJobber(user) && (
        <View style={[styles.company, { backgroundColor: colors.fill }]}>
          <Icon icon={Building} size={20} color="primary" />
          <AppText variant="secondary" style={styles.flex}>
            Une entreprise engage des jobbers, mais ne peut pas passer en mode jobber.
          </AppText>
        </View>
      )}
      <MyReviews me={user.id} mode="prestataire" />
    </>
  );
}

export default function PrestataireProfile() {
  const account = useAccount();
  const query = useQuery({
    queryKey: ['account'],
    queryFn: services.profile.account,
    enabled: account !== undefined,
  });
  const [draft, setDraft] = useState<string | null>(null);
  const save = useAction((bio: string) => services.profile.updatePrestataire({ bio }), {
    untilFresh: true,
  });
  const bio = account?.prestataire.bio ?? '';
  // « Terminé » enregistre le texte. On l'affiche aussitôt, sans attendre le service.
  const toggle = () => {
    if (draft === null) setDraft(bio);
    else {
      if (draft.trim() !== bio) save.mutate(draft.trim());
      setDraft(null);
    }
  };
  const shown =
    account && save.isPending
      ? { ...account, prestataire: { ...account.prestataire, bio: save.variables } }
      : account;
  return (
    <View style={styles.flex}>
      <ProfileHeader editing={draft !== null} onEdit={account ? toggle : undefined} />
      <AccountGate>
        {shown ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={styles.content}
          >
            <Profile account={shown} bio={draft} onBio={setDraft} />
          </ScrollView>
        ) : (
          <PageStates query={query} errorTitle="Impossible d'afficher votre profil" />
        )}
      </AccountGate>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  content: {
    gap: 22,
    paddingHorizontal: GUTTER,
    paddingTop: 10,
    paddingBottom: TAB_BAR_SPACE + 4,
  },
  links: { borderBottomWidth: 1 },
  company: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.control,
  },
});
