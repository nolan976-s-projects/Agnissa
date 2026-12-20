import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch, type Control, type FieldPath } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { CommuneField } from '@/components/commune-field';
import { TextField, type TextFieldProps } from '@/components/field';
import { Screen } from '@/components/screen';
import { Segments } from '@/components/segments';
import { Success } from '@/components/success';
import { Tap } from '@/components/tap';
import { TermsSheet } from '@/components/terms-sheet';
import { Checkbox } from '@/components/toggle';
import { formatPhone, formatSiret } from '@/domain/format';
import type { Company } from '@/domain/types';
import { isPhone, signUpSchema, type SignUpForm } from '@/domain/validation';
import { useAction } from '@/hooks/use-action';
import { useCompany } from '@/hooks/use-company';
import { services } from '@/services';
import { enterAccount } from '@/state/entry';
import { useSession, type AccountReason } from '@/state/session';
import { useTheme } from '@/theme/use-theme';

const continueLabels: Record<AccountReason, string> = {
  apply: 'Continuer ma candidature',
  publish: 'Continuer ma publication',
  offer: 'Continuer ma publication',
  message: 'Écrire mon message',
  page: 'Continuer',
};

/** Ce qui manque, dans l'ordre de la page. Sert de texte au bouton inactif. */
const missing: [FieldPath<SignUpForm>, string][] = [
  ['firstName', 'Indiquez votre prénom et votre nom'],
  ['lastName', 'Indiquez votre prénom et votre nom'],
  ['commune', 'Choisissez votre commune'],
  ['phone', 'Indiquez votre téléphone'],
  ['email', 'Indiquez votre e-mail'],
  ['accepted', 'Acceptez les conditions'],
];

interface FormFieldProps extends Omit<TextFieldProps, 'value' | 'onChangeText' | 'error'> {
  control: Control<SignUpForm>;
  name: Exclude<FieldPath<SignUpForm>, 'accepted'>;
  format?: (value: string) => string;
}

function FormField({ control, name, format = (v) => v, ...props }: FormFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...props}
          value={field.value}
          onChangeText={(value) => field.onChange(format(value))}
          onBlur={field.onBlur}
          error={field.value ? fieldState.error?.message : undefined}
        />
      )}
    />
  );
}

export default function SignUp() {
  const { colors } = useTheme();
  const { method } = useLocalSearchParams<{ method?: string }>();
  const mode = useSession((s) => s.mode);
  const pending = useSession((s) => s.pending);
  const setPending = useSession((s) => s.setPending);
  const jobber = mode === 'jobber';
  // Avec Google, Apple ou Facebook, le nom et l'e-mail sont déjà connus.
  const social = method !== 'email';

  const [second, setSecond] = useState(false);
  const isCompany = !jobber && second;
  const isPro = jobber && second;
  const [terms, setTerms] = useState(false);
  const [siret, setSiret] = useState('');
  const [edited, setEdited] = useState<Partial<Company>>({});
  const { found, searching, failed } = useCompany(isCompany ? siret : '');
  const company = found && { ...found.company, ...edited };

  const { control, handleSubmit } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    mode: 'onTouched',
    defaultValues: {
      firstName: social ? 'Nassim' : '',
      lastName: social ? 'Attoumani' : '',
      commune: '',
      phone: '',
      email: social ? 'nassim@exemple.fr' : '',
      accepted: false,
    },
  });
  const values = useWatch({ control });
  const invalid = new Set(
    signUpSchema.safeParse(values).error?.issues.map((issue) => issue.path[0]) ?? [],
  );
  const todo =
    isCompany && !company
      ? 'Indiquez votre SIRET'
      : isCompany && (!company?.legalName.trim() || !company.address.trim())
        ? 'Complétez votre entreprise'
        : missing.find(([name]) => invalid.has(name))?.[1];

  const create = useAction(services.auth.signUp);

  if (create.isSuccess) {
    const leave = () => enterAccount(2, isCompany);
    return (
      <Success
        title="Votre compte est prêt"
        body={
          isCompany
            ? `Vous pouvez publier vos annonces. Vos factures seront au nom de ${company?.legalName}.`
            : isPro
              ? 'Il reste à vérifier votre entreprise pour obtenir le badge Pro.'
              : "Vous pouvez commencer tout de suite. Il faudra vérifier votre identité avant d'être choisi ou payé."
        }
      >
        {isPro ? (
          <Button
            title="Vérifier mon entreprise"
            onPress={() => {
              setPending(null);
              leave();
              router.push('/jobber/become-pro');
            }}
          />
        ) : (
          <Button title={pending ? continueLabels[pending.reason] : 'Commencer'} onPress={leave} />
        )}
        {!isCompany && (
          <Button
            variant="secondary"
            title="Vérifier mon identité"
            onPress={() => {
              leave();
              router.push('/verify-identity');
            }}
          />
        )}
      </Success>
    );
  }

  return (
    <Screen
      title={jobber ? 'Inscription jobber' : 'Inscription prestataire'}
      contentStyle={styles.content}
      footer={
        <Button
          title={todo ?? "M'inscrire"}
          disabled={Boolean(todo)}
          loading={create.isPending}
          onPress={handleSubmit((form) =>
            create.mutate({ ...form, ...(isCompany && company && { company }) }),
          )}
        />
      }
    >
      <Segments
        label="Je suis"
        value={second ? 'second' : 'first'}
        onChange={(value) => setSecond(value === 'second')}
        options={[
          { value: 'first', label: jobber ? 'Particulier' : 'Je suis un particulier' },
          { value: 'second', label: jobber ? 'Professionnel' : 'Je suis une entreprise' },
        ]}
      />
      {isPro && (
        <AppText variant="secondary" color="secondary">
          Vous compléterez votre entreprise juste après : SIRET, justificatif et IBAN.
        </AppText>
      )}
      {isCompany && (
        <TextField
          label="SIRET"
          placeholder="14 chiffres"
          keyboardType="number-pad"
          value={siret}
          onChangeText={(value) => {
            setSiret(formatSiret(value));
            setEdited({});
          }}
          error={failed ? 'Recherche impossible. Réessayez dans un instant.' : undefined}
          helper={
            searching
              ? 'Recherche de votre entreprise…'
              : company
                ? 'Entreprise trouvée. Vérifiez les informations.'
                : 'Vos informations se remplissent toutes seules.'
          }
        />
      )}
      {isCompany && company && (
        <>
          <TextField
            label="Raison sociale"
            maxLength={80}
            value={company.legalName}
            onChangeText={(legalName) => setEdited({ ...edited, legalName })}
          />
          <TextField
            label="Adresse de facturation"
            maxLength={120}
            value={company.address}
            onChangeText={(address) => setEdited({ ...edited, address })}
          />
          <AppText variant="strong" accessibilityRole="header">
            Votre contact
          </AppText>
        </>
      )}
      <View style={styles.names}>
        <View style={styles.flex}>
          <FormField
            control={control}
            name="firstName"
            label={isCompany ? 'Prénom du contact' : 'Prénom'}
            autoComplete="given-name"
            maxLength={40}
          />
        </View>
        <View style={styles.flex}>
          <FormField
            control={control}
            name="lastName"
            label={isCompany ? 'Nom du contact' : 'Nom'}
            autoComplete="family-name"
            maxLength={40}
          />
        </View>
      </View>
      <Controller
        control={control}
        name="commune"
        render={({ field }) => <CommuneField value={field.value} onChange={field.onChange} />}
      />
      <FormField
        control={control}
        name="phone"
        label="Téléphone"
        placeholder="0639 00 00 00"
        keyboardType="phone-pad"
        autoComplete="tel"
        format={formatPhone}
        helper={
          values.phone && isPhone(values.phone)
            ? 'Il reste caché aux autres.'
            : 'Il reste caché aux autres. 10 chiffres.'
        }
      />
      <FormField
        control={control}
        name="email"
        label="E-mail"
        placeholder="prenom@exemple.fr"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        maxLength={80}
      />
      <View style={[styles.terms, { borderTopColor: colors.line }]}>
        <Controller
          control={control}
          name="accepted"
          render={({ field }) => (
            <Checkbox
              label="J'accepte les conditions de vente (CGV) et d'utilisation (CGU)."
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <Tap onPress={() => setTerms(true)} style={styles.read}>
          <AppText variant="label" color="primary">
            Lire les conditions
          </AppText>
        </Tap>
      </View>
      <TermsSheet open={terms} onClose={() => setTerms(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 18 },
  flex: { flex: 1 },
  names: { flexDirection: 'row', gap: 12 },
  terms: { paddingTop: 8, borderTopWidth: 1 },
  read: { alignSelf: 'flex-start', justifyContent: 'center', marginLeft: 36 },
});
