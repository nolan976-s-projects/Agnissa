import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { TextField } from '@/components/field';
import { Icon } from '@/components/icon';
import { Check, Clock, FileText, Gauge, Lock, ShieldCheck } from '@/components/icons';
import { LegalWarning } from '@/components/legal-warning';
import { goBack, Header, Screen } from '@/components/screen';
import { StepBar } from '@/components/step-bar';
import { Success } from '@/components/success';
import { Info } from '@/components/summary';
import { Tap } from '@/components/tap';
import { formatBirthDate, formatIban, formatSiret } from '@/domain/format';
import { emptyProDraft, isVerifiedPerson, missingForPro, PRO_STEPS } from '@/domain/pro';
import type { User } from '@/domain/types';
import { isIban } from '@/domain/validation';
import { pickPhotos } from '@/hooks/photos';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { useCompany } from '@/hooks/use-company';
import { services } from '@/services';
import { useSession } from '@/state/session';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// shortcut: le justificatif est une photo ou une capture. Accepter un PDF avec expo-document-picker.
function DocumentCard({
  title,
  detail,
  added,
  onPick,
}: {
  title: string;
  detail: string;
  added: boolean;
  onPick: (uri: string) => void;
}) {
  const { colors } = useTheme();
  return (
    <Tap
      accessibilityLabel={`${title}, ${added ? 'ajouté, changer' : 'ajouter'}`}
      onPress={async () => {
        const [uri] = await pickPhotos();
        if (uri) onPick(uri);
      }}
      style={[styles.document, { backgroundColor: added ? colors.soft : colors.fill }]}
    >
      <Icon icon={added ? Check : FileText} color="primary" />
      <View style={styles.flex}>
        <AppText variant="strong">{title}</AppText>
        <AppText variant="secondary" color="secondary">
          {detail}
        </AppText>
      </View>
      <AppText variant="label" color="primary">
        {added ? 'Ajouté' : 'Ajouter'}
      </AppText>
    </Tap>
  );
}

/** Refus expliqué : société, ou dirigeant différent. */
function Refusal({ title, body, action }: { title: string; body: string; action?: () => void }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="alert" style={[styles.refusal, { borderColor: colors.dangerText }]}>
      <AppText variant="strong" color="dangerText">
        {title}
      </AppText>
      <AppText>{body}</AppText>
      {action && (
        <Button
          variant="secondary"
          title="Inscrire la société comme prestataire"
          onPress={action}
        />
      )}
    </View>
  );
}

function ProForm({ user, retake, onSent }: { user: User; retake: boolean; onSent: () => void }) {
  const { colors } = useTheme();
  // Pour un document à refaire, on revient au dossier sans la page d'explication.
  const [step, setStep] = useState(retake ? 2 : 1);
  const [draft, setDraft] = useState(emptyProDraft);
  // Vrai quand on corrige une étape depuis le récapitulatif.
  const [fixing, setFixing] = useState(false);
  const { found, searching, failed } = useCompany(draft.siret);
  const send = useAction(services.profile.submitPro, { onSuccess: onSent });
  const set = (patch: Partial<typeof draft>) => setDraft({ ...draft, ...patch });
  const go = (next: number) => {
    setFixing(false);
    setStep(next);
  };
  const unverified = user.identity !== 'verified';
  const missing = missingForPro(step, draft, user, found);
  const named = draft.lastName.trim().length > 2 && draft.firstName.trim().length > 2;
  const summary = [
    { name: 'Entreprise', value: `${found?.company.legalName}, ${draft.siret}`, step: 2 },
    {
      name: 'Dirigeant',
      value: `${user.firstName} ${user.lastName}, ${draft.birthDate}`,
      step: 3,
    },
    {
      name: 'Justificatif',
      value: `Extrait d'immatriculation${draft.insurance ? ', assurance' : ''}`,
      step: 4,
    },
    { name: 'IBAN', value: `•••• ${draft.iban.replace(/\s/g, '').slice(-4)}`, step: 5 },
  ];

  const next = () => {
    if (step < PRO_STEPS) {
      go(fixing ? PRO_STEPS : step + 1);
      return;
    }
    if (!draft.registration) return;
    send.mutate({
      siret: draft.siret.replace(/\s/g, ''),
      iban: draft.iban,
      registrationUri: draft.registration,
      insuranceUri: draft.insurance,
    });
  };

  const footer = unverified ? (
    <>
      <AppText variant="secondary" color="secondary" center>
        Votre identité doit d'abord être vérifiée.
      </AppText>
      <Button title="Vérifier mon identité" onPress={() => router.push('/verify-identity')} />
    </>
  ) : (
    <Button
      title={
        missing ??
        (step === 1
          ? 'Commencer'
          : step === PRO_STEPS
            ? 'Envoyer mon dossier'
            : fixing
              ? 'Enregistrer'
              : 'Continuer')
      }
      disabled={missing !== null}
      loading={send.isPending}
      onPress={next}
    />
  );

  return (
    <Screen
      header={
        <View>
          <Header
            title="Compte professionnel"
            onBack={step === 1 ? goBack : () => go(fixing ? PRO_STEPS : step - 1)}
          />
          <StepBar step={step} count={PRO_STEPS} />
        </View>
      }
      footer={footer}
    >
      <AppText variant="small" color="secondary">
        Étape {step} sur {PRO_STEPS}
      </AppText>
      {step === 1 && (
        <>
          <AppText variant="h1">Passer en professionnel</AppText>
          <AppText color="secondary">
            Si vous travaillez régulièrement pour en tirer un revenu, ce statut est fait pour vous.
          </AppText>
          <Info icon={ShieldCheck} title="Badge Pro">
            Il apparaît sur votre profil et vos candidatures.
          </Info>
          <Info icon={Gauge} title="Plus de plafond">
            Candidatez et publiez sans limite.
          </Info>
          <Info icon={FileText} title="Factures automatiques">
            Agnissa les prépare après chaque prestation.
          </Info>
          <LegalWarning />
        </>
      )}
      {step === 2 && (
        <>
          <AppText variant="h1">Votre entreprise</AppText>
          <TextField
            label="SIRET"
            placeholder="14 chiffres"
            keyboardType="number-pad"
            value={draft.siret}
            onChangeText={(value) => set({ siret: formatSiret(value) })}
            error={failed ? 'Recherche impossible. Réessayez dans un instant.' : undefined}
            helper={
              searching
                ? 'Recherche de votre entreprise…'
                : found
                  ? 'Entreprise trouvée.'
                  : 'Vos informations se remplissent toutes seules.'
            }
          />
          {found && (
            <View style={[styles.company, { backgroundColor: colors.fill }]}>
              {[
                { label: 'Raison sociale', value: found.company.legalName },
                { label: 'Forme juridique', value: found.company.legalForm },
                { label: 'Adresse', value: found.company.address },
                { label: "Code d'activité", value: found.company.activity },
              ].map(({ label, value }) => (
                <View key={label} accessible>
                  <AppText variant="small" color="secondary">
                    {label}
                  </AppText>
                  <AppText variant="strong">{value}</AppText>
                </View>
              ))}
            </View>
          )}
          {found && !found.isSoleTrader && (
            <Refusal
              title="Une société ne peut pas être jobber"
              body="Seules les entreprises individuelles (micro-entreprise, EI) sont acceptées. Une société peut s'inscrire comme prestataire pour engager des jobbers."
              action={() => {
                // La société a son propre compte : on quitte celui de la personne.
                useSession.getState().signOut();
                useSession.getState().setMode('prestataire');
                if (router.canDismiss()) router.dismissAll();
                router.replace('/prestataire');
                router.push({ pathname: '/sign-up', params: { method: 'email' } });
              }}
            />
          )}
        </>
      )}
      {step === 3 && (
        <>
          <AppText variant="h1">Le dirigeant</AppText>
          <AppText color="secondary">
            Ce doit être vous : la personne dont l'identité est vérifiée sur ce compte.
          </AppText>
          <TextField
            label="Nom"
            autoComplete="family-name"
            maxLength={40}
            value={draft.lastName}
            onChangeText={(lastName) => set({ lastName })}
          />
          <TextField
            label="Prénom"
            autoComplete="given-name"
            maxLength={40}
            value={draft.firstName}
            onChangeText={(firstName) => set({ firstName })}
          />
          <TextField
            label="Date de naissance"
            placeholder="JJ/MM/AAAA"
            keyboardType="number-pad"
            maxLength={10}
            value={draft.birthDate}
            onChangeText={(value) => set({ birthDate: formatBirthDate(value) })}
          />
          {named && !isVerifiedPerson(draft, user) && (
            <Refusal
              title="Ce n'est pas la même personne"
              body={`Le dirigeant doit être ${user.firstName} ${user.lastName}, l'identité vérifiée de ce compte.`}
            />
          )}
        </>
      )}
      {step === 4 && (
        <>
          <AppText variant="h1">Le justificatif</AppText>
          <DocumentCard
            title="Extrait d'immatriculation"
            detail="Avis de situation INSEE ou extrait RNE, de moins de 3 mois"
            added={draft.registration !== undefined}
            onPick={(registration) => set({ registration })}
          />
          <DocumentCard
            title="Assurance professionnelle"
            detail="Attestation de responsabilité civile, facultatif"
            added={draft.insurance !== undefined}
            onPick={(insurance) => set({ insurance })}
          />
        </>
      )}
      {step === 5 && (
        <>
          <AppText variant="h1">Votre IBAN professionnel</AppText>
          <TextField
            label="IBAN"
            placeholder="FR76…"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={34}
            value={draft.iban}
            onChangeText={(value) => set({ iban: formatIban(value) })}
            helper={
              isIban(draft.iban)
                ? `Compte au nom de ${user.firstName} ${user.lastName}.`
                : 'Un IBAN français a 27 caractères.'
            }
          />
          <View style={styles.private}>
            <Icon icon={Lock} size={20} color="primary" />
            <AppText variant="secondary" color="secondary" style={styles.flex}>
              Vos retraits iront sur ce compte. Les autres utilisateurs ne le voient jamais.
            </AppText>
          </View>
        </>
      )}
      {step === PRO_STEPS && (
        <>
          <AppText variant="h1">Tout est bon ?</AppText>
          <View>
            {summary.map(({ name, value, step: target }) => (
              <View key={name} style={[styles.line, { borderTopColor: colors.line }]}>
                <View style={styles.flex}>
                  <AppText variant="small" color="secondary">
                    {name}
                  </AppText>
                  <AppText variant="strong">{value}</AppText>
                </View>
                <Tap
                  accessibilityLabel={`Modifier : ${name}`}
                  onPress={() => {
                    setStep(target);
                    setFixing(true);
                  }}
                  style={styles.edit}
                >
                  <AppText variant="label" color="primary">
                    Modifier
                  </AppText>
                </Tap>
              </View>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

function BecomePro() {
  const account = useAccount();
  const [retaking, setRetaking] = useState(false);
  if (!account) return <Screen title="Compte professionnel">{null}</Screen>;
  const { pro } = account.jobber;
  if (pro === 'pending') {
    return (
      <Success
        icon={Clock}
        iconColor="primary"
        title="Vérification en cours"
        body="Votre dossier est bien reçu. Vous recevrez une notification avec le résultat. En attendant, votre compte reste Particulier."
      >
        <Button title="Terminer" onPress={goBack} />
      </Success>
    );
  }
  if (pro === 'approved') {
    return (
      <Success
        icon={ShieldCheck}
        title="Compte pro validé"
        body="Le badge Pro apparaît sur votre profil. Vous n'avez plus de plafond et vos factures sont automatiques."
      >
        <Button title="Terminer" onPress={goBack} />
      </Success>
    );
  }
  if (pro === 'retake' && !retaking) {
    return (
      <Success
        icon={FileText}
        iconColor="dangerText"
        title="Document à refaire"
        body="Votre extrait d'immatriculation a plus de 3 mois. Envoyez un document plus récent."
      >
        <Button title="Reprendre le document" onPress={() => setRetaking(true)} />
        <Button variant="secondary" title="Plus tard" onPress={goBack} />
      </Success>
    );
  }
  return (
    <ProForm user={account.user} retake={pro === 'retake'} onSent={() => setRetaking(false)} />
  );
}

export default function BecomeProPage() {
  return (
    <AccountGate>
      <BecomePro />
    </AccountGate>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  document: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.card,
  },
  refusal: { gap: 12, padding: 16, borderWidth: 1.5, borderRadius: radius.card },
  company: { gap: 10, padding: 16, borderRadius: radius.card },
  private: { flexDirection: 'row', gap: 10 },
  line: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  edit: { justifyContent: 'center' },
});
