import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ActivityCard } from '@/components/activity-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { CreditCard, ShieldCheck } from '@/components/icons';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { Block, ListStates, Skeleton } from '@/components/states';
import { Success } from '@/components/success';
import { Info } from '@/components/summary';
import { formatDate, formatMoney, formatWhenInline } from '@/domain/format';
import { useAction } from '@/hooks/use-action';
import { useList } from '@/hooks/use-list';
import { services, type WalletView } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const parse = (text: string) => Math.round((Number(text.replace(',', '.')) || 0) * 100);
const toText = (cents: number) =>
  cents % 100 ? (cents / 100).toFixed(2).replace('.', ',') : String(cents / 100);

function WithdrawSheet({
  wallet,
  open,
  onClose,
  onDone,
}: {
  wallet: WalletView;
  open: boolean;
  onClose: () => void;
  onDone: (amount: number) => void;
}) {
  const { colors, dark } = useTheme();
  // Tout l'argent disponible est proposé tant que rien n'est écrit.
  const [written, setWritten] = useState<string | null>(null);
  const text = written ?? toText(wallet.available);
  const amount = parse(text);
  const tooMuch = amount > wallet.available;
  const withdraw = useAction(services.wallet.withdraw, {
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setWritten(null);
      onDone(amount);
    },
  });
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Retirer"
      footer={
        <Button
          title={amount ? `Retirer ${formatMoney(amount)}` : 'Indiquez un montant'}
          disabled={!amount || tooMuch}
          loading={withdraw.isPending}
          onPress={() => withdraw.mutate(amount)}
        />
      }
    >
      <View style={styles.amount}>
        <AppText variant="label">Montant</AppText>
        <View style={[styles.field, { backgroundColor: colors.fill }]}>
          <TextInput
            accessibilityLabel="Montant à retirer en euros"
            keyboardType="decimal-pad"
            keyboardAppearance={dark ? 'dark' : 'light'}
            selectionColor={colors.primary}
            maxFontSizeMultiplier={1.2}
            maxLength={8}
            value={text}
            onChangeText={(next) => setWritten(next.replace(/[^\d,.]/g, ''))}
            style={[styles.input, { color: colors.text }]}
          />
          <AppText style={styles.euro}>€</AppText>
        </View>
        <AppText
          variant="secondary"
          color={tooMuch ? 'dangerText' : 'secondary'}
          accessibilityLiveRegion="polite"
        >
          {tooMuch
            ? `Vous avez ${formatMoney(wallet.available)} disponibles.`
            : 'Aucun frais sur le retrait.'}
        </AppText>
      </View>
      <Info icon={CreditCard} title={`Compte bancaire finissant par ${wallet.ibanEnd}`} />
    </Sheet>
  );
}

function WalletContent({ wallet, onWithdraw }: { wallet: WalletView; onWithdraw: () => void }) {
  const { colors } = useTheme();
  const verified = wallet.identity === 'verified';
  const [next] = wallet.pendingBookings;
  return (
    <View style={styles.content}>
      <View style={styles.top}>
        <AppText color="secondary">Disponible</AppText>
        <AppText
          variant="amount"
          accessibilityLiveRegion="polite"
          style={styles.available}
          adjustsFontSizeToFit
          numberOfLines={1}
        >
          {formatMoney(wallet.available)}
        </AppText>
        <AppText color="secondary">
          Votre argent reste ici. Vous le retirez quand vous voulez.
        </AppText>
        <View style={styles.action}>
          {verified ? (
            <Button
              variant="secondary"
              title={wallet.available > 0 ? 'Retirer' : 'Rien à retirer'}
              disabled={wallet.available <= 0}
              onPress={onWithdraw}
            />
          ) : (
            <>
              <AppText>Vérifiez votre identité pour recevoir votre argent.</AppText>
              <Button
                title="Vérifier mon identité"
                onPress={() => router.push('/verify-identity')}
              />
            </>
          )}
        </View>
      </View>
      <View style={[styles.pending, { backgroundColor: colors.fill }]}>
        <View style={styles.between}>
          <AppText variant="strong" style={styles.flex}>
            En attente de validation
          </AppText>
          <AppText variant="h2" accessibilityRole="text">
            {formatMoney(wallet.pending)}
          </AppText>
        </View>
        <AppText variant="secondary" color="secondary">
          {!next
            ? "L'argent de vos prochains travaux apparaîtra ici."
            : wallet.pendingBookings.length === 1
              ? `${next.listing.title}, ${formatWhenInline(next.listing.startsAt)}. Versé quand ${next.prestataire.name} valide, ou 48\u00a0h après la fin du travail.`
              : `${wallet.pendingBookings.length} travaux. L'argent est versé à chaque validation, ou 48\u00a0h après la fin du travail.`}
        </AppText>
      </View>
      {wallet.pro === 'approved' ? (
        <View style={[styles.pending, { backgroundColor: colors.fill }]}>
          <Info icon={ShieldCheck} title="Compte professionnel">
            Pas de plafond. Vos factures sont automatiques.
          </Info>
        </View>
      ) : (
        <ActivityCard activity={wallet.activity} />
      )}
      <View>
        <AppText variant="h2" style={styles.history}>
          Historique
        </AppText>
        {wallet.transactions.length === 0 && (
          <AppText color="secondary">Vos gains et vos retraits apparaîtront ici.</AppText>
        )}
        {wallet.transactions.map(({ id, label, amount, createdAt }) => (
          <View key={id} accessible style={[styles.line, { borderTopColor: colors.line }]}>
            <View style={styles.flex}>
              <AppText variant="body">{label}</AppText>
              <AppText variant="secondary" color="secondary">
                {formatDate(createdAt)}
              </AppText>
            </View>
            <AppText variant="strong" color={amount > 0 ? 'primary' : 'text'}>
              {amount > 0 ? '+' : ''}
              {formatMoney(amount)}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const skeleton = (
  <Skeleton>
    <View style={{ gap: 20, paddingHorizontal: 20 }}>
      <Block width="40%" height={18} />
      <Block width="64%" height={52} />
      <Block height={52} round={radius.control} />
      <Block height={96} round={radius.control} />
      <Block height={150} round={radius.card} />
    </View>
  </Skeleton>
);

export default function Wallet() {
  const query = useList('wallet', [], async () => [await services.wallet.get()]);
  const [open, setOpen] = useState(false);
  const [withdrawn, setWithdrawn] = useState<number | null>(null);
  const wallet = query.items[0];
  if (withdrawn !== null) {
    return (
      <Success
        title="Retrait demandé"
        body={`${formatMoney(withdrawn)} vers votre compte bancaire. Vous recevrez une notification quand l'argent est versé.`}
      >
        <Button title="Terminer" onPress={() => setWithdrawn(null)} />
      </Success>
    );
  }
  return (
    <Screen title="Portefeuille">
      <View style={styles.bleed}>
        <ListStates
          query={query}
          skeleton={skeleton}
          errorTitle="Impossible d'afficher votre portefeuille"
          offlineText="Voici votre portefeuille de la dernière visite."
          empty={{
            title: 'Votre portefeuille est vide',
            body: "L'argent de vos travaux validés arrivera ici.",
          }}
        >
          {([item]) => <WalletContent wallet={item} onWithdraw={() => setOpen(true)} />}
        </ListStates>
      </View>
      {wallet && (
        <WithdrawSheet
          wallet={wallet}
          open={open}
          onClose={() => setOpen(false)}
          onDone={(amount) => {
            setOpen(false);
            setWithdrawn(amount);
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  bleed: { marginHorizontal: -20 },
  content: { gap: 26, paddingHorizontal: 20, paddingTop: 8 },
  top: { gap: 4 },
  available: { fontSize: 52, lineHeight: 60, letterSpacing: -2 },
  action: { gap: 12, paddingTop: 14 },
  pending: { gap: 4, padding: 16, borderRadius: radius.control },
  between: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  history: { paddingBottom: 8 },
  line: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  amount: { gap: 8 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: radius.control,
  },
  input: { flex: 1, minWidth: 0, height: 64, padding: 0, fontSize: 32, fontWeight: '700' },
  euro: { fontSize: 24, lineHeight: 32, fontWeight: '600' },
});
