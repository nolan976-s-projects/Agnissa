import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BrandLogo } from '@/components/brand-logo';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Mail } from '@/components/icons';
import { Screen } from '@/components/screen';
import { Tap } from '@/components/tap';
import { useAction } from '@/hooks/use-action';
import { services, type SignInMethod } from '@/services';
import { enterAccount, leaveSignIn } from '@/state/entry';
import { useSession, type AccountReason } from '@/state/session';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const reasons: Record<AccountReason, string> = {
  apply: 'Il faut un compte pour candidater. Cela prend une minute.',
  message: 'Il faut un compte pour écrire un message. Cela prend une minute.',
  publish: 'Il faut un compte pour publier une annonce. Cela prend une minute.',
  offer: 'Il faut un compte pour proposer vos services. Cela prend une minute.',
  page: 'Cette page a besoin de votre compte.',
};

const methods: { method: SignInMethod; label: string }[] = [
  { method: 'google', label: 'Continuer avec Google' },
  { method: 'apple', label: 'Continuer avec Apple' },
  { method: 'facebook', label: 'Continuer avec Facebook' },
  { method: 'email', label: 'Continuer avec un e-mail' },
];

export default function SignIn() {
  const { colors } = useTheme();
  const pending = useSession((s) => s.pending);
  const setPending = useSession((s) => s.setPending);
  const connect = useAction(
    async (method: SignInMethod) => {
      const { known } = await services.auth.signIn(method);
      const account = known ? await services.profile.account() : null;
      return { method, account };
    },
    {
      onSuccess: ({ method, account }) => {
        if (account) enterAccount(1, Boolean(account.user.company));
        else router.push({ pathname: '/sign-up', params: { method } });
      },
    },
  );
  return (
    <Screen
      contentStyle={styles.content}
      footer={
        <Button
          variant="secondary"
          title="Faire ça plus tard"
          onPress={() => {
            // En visite, on revient simplement à la page d'avant.
            if (pending) {
              setPending(null);
              router.back();
            } else {
              leaveSignIn(0);
            }
          }}
        />
      }
    >
      <View style={styles.texts}>
        <AppText variant="h1">Votre compte</AppText>
        <AppText variant="body" color="secondary">
          {pending ? reasons[pending.reason] : 'Pour candidater, publier et être payé en sécurité.'}
        </AppText>
      </View>
      <View style={styles.methods}>
        {methods.map(({ method, label }) => (
          <Tap
            key={method}
            accessibilityLabel={label}
            accessibilityState={{ busy: connect.isPending }}
            disabled={connect.isPending}
            onPress={() => connect.mutate(method)}
            style={[
              styles.method,
              { borderColor: colors.border, backgroundColor: colors.surface },
              connect.isPending && connect.variables !== method && styles.waiting,
            ]}
          >
            <View style={styles.logo}>
              {method === 'email' ? <Icon icon={Mail} size={22} /> : <BrandLogo brand={method} />}
            </View>
            <AppText variant="strong" center style={styles.label}>
              {connect.isPending && connect.variables === method ? 'Connexion…' : label}
            </AppText>
            <View style={styles.logo} />
          </Tap>
        ))}
        <AppText variant="secondary" color="secondary" center>
          Vous avez déjà un compte ? Choisissez le même moyen, vous le retrouverez.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', gap: 28 },
  texts: { gap: 8 },
  methods: { gap: 12 },
  method: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    borderWidth: 1,
    borderRadius: radius.control,
  },
  waiting: { opacity: 0.5 },
  logo: { width: 24, alignItems: 'center' },
  label: { flex: 1 },
});
