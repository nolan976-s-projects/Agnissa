import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { ArrowLeftRight, Bookmark, ChevronRight, Tag, Wallet } from '@/components/icons';
import { JobberSections } from '@/components/jobber-sections';
import { switchMode } from '@/components/mode-switch';
import { Bio, MyReviews, ProfileHead, ProfileHeader } from '@/components/profile-parts';
import { Row } from '@/components/row';
import { TAB_BAR_SPACE } from '@/components/screen';
import { PageStates } from '@/components/states';
import { Tap } from '@/components/tap';
import { formatMoney } from '@/domain/format';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { useWallet } from '@/hooks/use-limit';
import { services, type AccountView } from '@/services';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function WalletCard() {
  const { colors } = useTheme();
  const wallet = useWallet();
  const available = formatMoney(wallet?.available ?? 0);
  const pending = formatMoney(wallet?.pending ?? 0);
  return (
    <Tap
      accessibilityLabel={`Portefeuille : ${available} disponibles, ${pending} en attente`}
      onPress={() => router.push('/jobber/wallet')}
      style={[styles.wallet, { backgroundColor: colors.accent }]}
    >
      <View style={styles.walletHead}>
        <Icon icon={Wallet} size={22} color="onAccent" />
        <AppText variant="strong" color="onAccent" style={styles.flex}>
          Portefeuille
        </AppText>
        <Icon icon={ChevronRight} size={20} color="onAccent" />
      </View>
      <View style={styles.amounts}>
        <View style={styles.flex}>
          <AppText variant="amount" color="onAccent" adjustsFontSizeToFit numberOfLines={1}>
            {available}
          </AppText>
          <AppText variant="secondary" color="onAccentSoft">
            Disponible
          </AppText>
        </View>
        <View style={styles.pending}>
          <AppText variant="strong" color="onAccent">
            {pending}
          </AppText>
          <AppText variant="secondary" color="onAccentSoft">
            En attente
          </AppText>
        </View>
      </View>
    </Tap>
  );
}

interface ProfileProps {
  account: AccountView;
  /** Présentation en cours d'écriture. `null` en lecture. */
  bio: string | null;
  onBio: (bio: string) => void;
}

function Profile({ account, bio, onBio }: ProfileProps) {
  const { colors } = useTheme();
  const { user, jobber } = account;
  const editing = bio !== null;
  const offers = useQuery({ queryKey: ['offers', 'form'], queryFn: services.offers.mine });
  const online = offers.data?.filter((s) => s.online).length;
  return (
    <>
      <ProfileHead
        account={account}
        badge={jobber.pro === 'approved' ? 'Pro' : 'Particulier'}
        rating={jobber.rating}
        editing={editing}
      />
      <Bio value={bio ?? jobber.bio} editing={editing} onChange={onBio} />
      <WalletCard />
      <View style={[styles.links, { borderBottomColor: colors.line }]}>
        <Row
          icon={Tag}
          title="Mes annonces"
          value={online === undefined ? undefined : `${online} en ligne`}
          onPress={() => router.push('/jobber/services')}
        />
        <Row
          icon={Bookmark}
          title="Jobs enregistrés"
          onPress={() => router.push({ pathname: '/jobber/search', params: { row: 'saved' } })}
        />
        <Row
          icon={ArrowLeftRight}
          title="Passer en mode prestataire"
          onPress={() => switchMode('prestataire')}
        />
      </View>
      <JobberSections profile={jobber} editing={editing} />
      <MyReviews me={user.id} mode="jobber" />
    </>
  );
}

export default function JobberProfile() {
  const account = useAccount();
  const query = useQuery({
    queryKey: ['account'],
    queryFn: services.profile.account,
    enabled: account !== undefined,
  });
  const [draft, setDraft] = useState<string | null>(null);
  const save = useAction((bio: string) => services.profile.updateJobber({ bio }), {
    untilFresh: true,
  });
  const bio = account?.jobber.bio ?? '';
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
      ? { ...account, jobber: { ...account.jobber, bio: save.variables } }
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
  wallet: { gap: 10, paddingHorizontal: 18, paddingVertical: 16, borderRadius: radius.card },
  walletHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  amounts: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  pending: { alignItems: 'flex-end' },
  links: { borderBottomWidth: 1 },
});
