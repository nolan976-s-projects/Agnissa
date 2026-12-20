import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountGate } from '@/components/account-gate';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Camera, Check, Clock, CreditCard, Lock, ShieldCheck, Users } from '@/components/icons';
import { RadioRow } from '@/components/radio-row';
import { goBack, Screen } from '@/components/screen';
import { Block, Skeleton } from '@/components/states';
import { Success } from '@/components/success';
import { Info } from '@/components/summary';
import { Tap } from '@/components/tap';
import type { ImageRef } from '@/domain/types';
import { takePhoto } from '@/hooks/photos';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { services } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const documents = {
  "Carte d'identité": ['Devant', 'Derrière'],
  Passeport: ['Page avec la photo'],
  'Titre de séjour': ['Devant', 'Derrière'],
} as const;
type DocumentName = keyof typeof documents;
const names = Object.keys(documents) as DocumentName[];

function IdentityForm({ onSent }: { onSent: () => void }) {
  const { colors } = useTheme();
  const [name, setName] = useState<DocumentName>("Carte d'identité");
  const [photos, setPhotos] = useState<Record<string, ImageRef>>({});
  const send = useAction(services.profile.submitIdentity, { onSuccess: onSent });
  const faces = documents[name];
  const ready = faces.every((face) => photos[face]);
  return (
    <Screen
      title="Mon identité"
      footer={
        <Button
          title={ready ? 'Envoyer' : 'Ajoutez les photos'}
          disabled={!ready}
          loading={send.isPending}
          onPress={() => send.mutate(faces.map((face) => photos[face]))}
        />
      }
    >
      <AppText variant="h1">Vérifier mon identité</AppText>
      <View style={styles.reasons}>
        <Info icon={Users} title="Plus de confiance">
          « Identité vérifiée » apparaît sur votre profil.
        </Info>
        <Info icon={CreditCard} title="Pour être choisi et payé">
          La vérification est nécessaire avant les deux.
        </Info>
        <Info icon={Lock} title="Vos documents restent cachés">
          Les autres utilisateurs ne les voient jamais.
        </Info>
      </View>
      <View accessibilityRole="radiogroup">
        <AppText variant="h2" style={styles.heading}>
          Votre document
        </AppText>
        {names.map((value) => (
          <RadioRow
            key={value}
            label={value}
            selected={value === name}
            onPress={() => {
              setName(value);
              setPhotos({});
            }}
          />
        ))}
      </View>
      <View style={styles.faces}>
        {faces.map((face) => {
          const taken = photos[face] !== undefined;
          return (
            <Tap
              key={face}
              accessibilityLabel={taken ? `${face}, photo prise, reprendre` : `Photo : ${face}`}
              onPress={async () => {
                const photo = await takePhoto();
                if (photo) setPhotos((current) => ({ ...current, [face]: photo }));
              }}
              style={[styles.face, { backgroundColor: taken ? colors.soft : colors.fill }]}
            >
              <Icon icon={taken ? Check : Camera} size={26} color="primary" />
              <AppText variant="strong" color="primary" center>
                {face}
              </AppText>
            </Tap>
          );
        })}
      </View>
    </Screen>
  );
}

function Identity() {
  const account = useAccount();
  const [retaking, setRetaking] = useState(false);
  if (!account) {
    return (
      <Screen title="Mon identité">
        <Skeleton>
          <View style={styles.reasons}>
            <Block width="70%" height={30} />
            <Block height={160} round={radius.card} />
          </View>
        </Skeleton>
      </Screen>
    );
  }
  const { identity } = account.user;
  if (identity === 'pending') {
    return (
      <Success
        icon={Clock}
        iconColor="primary"
        title="Vérification en cours"
        body="Vos photos sont bien reçues. Vous recevrez une notification avec le résultat. En attendant, vous pouvez publier et candidater."
      >
        <Button title="Terminer" onPress={goBack} />
      </Success>
    );
  }
  if (identity === 'verified') {
    return (
      <Success
        icon={ShieldCheck}
        title="Identité vérifiée"
        body="Vous pouvez être choisi et payé. Vos documents restent cachés aux autres utilisateurs."
      >
        <Button title="Terminer" onPress={goBack} />
      </Success>
    );
  }
  if (identity === 'retake' && !retaking) {
    return (
      <Success
        icon={Camera}
        iconColor="primary"
        title="La photo est à refaire"
        body="Le document est flou, nous ne pouvons pas le lire. Posez-le à plat, dans un endroit bien éclairé, sans reflet."
      >
        <Button title="Reprendre la photo" onPress={() => setRetaking(true)} />
        <Button variant="secondary" title="Plus tard" onPress={goBack} />
      </Success>
    );
  }
  return <IdentityForm onSent={() => setRetaking(false)} />;
}

export default function VerifyIdentity() {
  return (
    <AccountGate>
      <Identity />
    </AccountGate>
  );
}

const styles = StyleSheet.create({
  reasons: { gap: 16 },
  heading: { paddingBottom: 8 },
  faces: { flexDirection: 'row', gap: 12 },
  face: {
    flex: 1,
    minHeight: 112,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: radius.control,
  },
});
