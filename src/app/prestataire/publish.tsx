import { useQuery } from '@tanstack/react-query';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState, type ComponentRef } from 'react';
import { BackHandler, StyleSheet, View, type ScrollView } from 'react-native';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { CategoryTiles } from '@/components/category-tiles';
import { IconButton } from '@/components/icon-button';
import { X } from '@/components/icons';
import {
  DescribeStep,
  PriceStep,
  ReviewStep,
  WhenStep,
  WhereStep,
} from '@/components/publish-steps';
import { goBack, Header, Screen } from '@/components/screen';
import { Success } from '@/components/success';
import { emptyDraft, missingIn, toListingDraft, type Draft } from '@/domain/draft';
import type { CategoryId } from '@/domain/types';
import { useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { services } from '@/services';
import { duration } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const titles = [
  'De quoi avez-vous besoin ?',
  'Décrivez le travail',
  'Quand ?',
  'Où ?',
  'Comment fixer le prix ?',
  'Tout est bon ?',
];
const LAST = titles.length;

export default function Publish() {
  const { colors } = useTheme();
  const { category, invite } = useLocalSearchParams<{ category?: CategoryId; invite?: string }>();
  const account = useAccount();
  const invited = useQuery({
    queryKey: ['person', invite],
    queryFn: () => services.jobbers.person(invite!),
    enabled: Boolean(invite),
  }).data;
  const [saved, setDraft] = useState<Draft>({ ...emptyDraft, category: category ?? null });
  // La commune du compte est proposée d'avance.
  const draft = { ...saved, commune: saved.commune || (account?.user.place.commune ?? '') };
  const [step, setStep] = useState(category ? 2 : 1);
  const [forward, setForward] = useState(true);
  /** Copie d'avant une modification lancée depuis la relecture. */
  const [before, setBefore] = useState<Draft | null>(null);
  const [published, setPublished] = useState<string | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const editing = before !== null;
  const missing = missingIn(step, draft);

  const go = (next: number, isForward: boolean) => {
    setForward(isForward);
    setStep(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const update = (patch: Partial<Draft>) =>
    setDraft((current) => ({ ...current, commune: draft.commune, ...patch }));
  const back = () => {
    if (before) {
      setDraft(before);
      setBefore(null);
      go(LAST, false);
    } else if (step > 1) go(step - 1, false);
    else goBack();
  };
  const next = () => {
    setBefore(null);
    go(editing ? LAST : step + 1, !editing);
  };
  const publish = useAction(
    () => {
      const listing = toListingDraft(draft, invite);
      return listing ? services.listings.publish(listing) : Promise.reject(new Error());
    },
    { onSuccess: setPublished },
  );

  // Le retour d'Android recule d'une étape au lieu de perdre l'annonce.
  const onHardwareBack = useEffectEvent(() => {
    if (published || (step === 1 && !editing)) return false;
    back();
    return true;
  });
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => onHardwareBack());
    return () => listener.remove();
  }, []);

  if (published) {
    return (
      <Success
        title="Votre annonce est en ligne"
        body={`${invited ? `${invited.name} reçoit votre proposition. ` : ''}Vous recevrez une notification à chaque candidature.`}
      >
        <Button
          title="Voir mon annonce"
          onPress={() =>
            router.replace({ pathname: '/prestataire/candidates/[id]', params: { id: published } })
          }
        />
        <Button
          variant="secondary"
          title="Parcourir les profils"
          onPress={() => router.dismissTo('/prestataire/find')}
        />
      </Success>
    );
  }

  return (
    <>
      <Stack.Screen options={{ gestureEnabled: step === 1 && !editing }} />
      <Screen
        scrollRef={scroll}
        header={
          <View>
            <Header
              title={editing ? 'Modifier' : `Étape ${step} sur ${LAST}`}
              hideBack={step === 1 && !editing}
              onBack={back}
              right={!editing && <IconButton icon={X} label="Fermer" onPress={goBack} />}
            />
            {!editing && (
              <View style={[styles.track, { backgroundColor: colors.soft }]}>
                <View
                  style={[
                    styles.bar,
                    { width: `${(step / LAST) * 100}%`, backgroundColor: colors.primary },
                  ]}
                />
              </View>
            )}
          </View>
        }
        footer={
          (step > 1 || editing) && (
            <Button
              title={missing ?? (editing ? 'Enregistrer' : step === LAST ? 'Publier' : 'Continuer')}
              disabled={missing !== null}
              loading={publish.isPending}
              onPress={() => (step === LAST ? publish.mutate(undefined) : next())}
            />
          )
        }
      >
        <Animated.View
          key={`${step}-${editing}`}
          entering={(forward ? FadeInRight : FadeInLeft).duration(duration.screen)}
          style={styles.step}
        >
          <View style={styles.title}>
            <AppText variant="h1">{titles[step - 1]}</AppText>
            {invited && step === 1 && (
              <AppText color="secondary">{invited.name} recevra votre proposition.</AppText>
            )}
          </View>
          {step === 1 && (
            <CategoryTiles
              selected={draft.category}
              onPress={(id) => {
                update(id === draft.category ? {} : { category: id, answers: {} });
                next();
              }}
            />
          )}
          {step === 2 && <DescribeStep draft={draft} update={update} />}
          {step === 3 && <WhenStep draft={draft} update={update} />}
          {step === 4 && <WhereStep draft={draft} update={update} />}
          {step === 5 && <PriceStep draft={draft} update={update} />}
          {step === 6 && (
            <ReviewStep
              draft={draft}
              edit={(target) => {
                setBefore(draft);
                go(target, true);
              }}
            />
          )}
        </Animated.View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, marginHorizontal: 20, borderRadius: 2, overflow: 'hidden' },
  bar: { height: 4, borderRadius: 2 },
  step: { gap: 20 },
  title: { gap: 4 },
});
