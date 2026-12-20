import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { answersSummary, categoryById } from '@/domain/categories';
import { communeCenter, COMMUNES, normalize, placeLabel } from '@/domain/communes';
import { draftAnswers, draftStart, MAX_HOURS, MAX_PHOTOS, type Draft } from '@/domain/draft';
import { formatWhen, plural } from '@/domain/format';
import type { Pricing } from '@/domain/types';
import { pickPhotos } from '@/hooks/photos';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Photo } from './avatar';
import { Button } from './button';
import { Calendar } from './calendar';
import { asOptions, Chips } from './chip';
import { CommuneField } from './commune-field';
import { Field, TextField } from './field';
import { Icon } from './icon';
import { IconButton } from './icon-button';
import { Camera, Check, ChevronDown, ChevronRight, Lock, Minus, Plus, X } from './icons';
import { MapCard } from './map-card';
import { Row } from './row';
import { Sheet } from './sheet';
import { Tap } from './tap';
import { Wheel } from './wheel';

interface StepProps {
  draft: Draft;
  update: (patch: Partial<Draft>) => void;
}

export function DescribeStep({ draft, update }: StepProps) {
  const { colors } = useTheme();
  const { questions } = categoryById(draft.category ?? 'other');
  return (
    <>
      <View style={styles.group}>
        <View style={styles.between}>
          <AppText variant="label">Photos (facultatif)</AppText>
          <AppText variant="small" color="secondary" accessibilityLiveRegion="polite">
            {draft.photos.length} sur {MAX_PHOTOS}
          </AppText>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bleed}
          contentContainerStyle={styles.photos}
        >
          {draft.photos.length < MAX_PHOTOS && (
            <Tap
              accessibilityLabel="Ajouter des photos"
              onPress={async () => {
                const added = await pickPhotos(MAX_PHOTOS - draft.photos.length);
                if (added.length) update({ photos: [...draft.photos, ...added] });
              }}
              style={[styles.photo, styles.add, { backgroundColor: colors.fill }]}
            >
              <Icon icon={Camera} color="primary" />
              <AppText variant="label" color="primary">
                Ajouter
              </AppText>
            </Tap>
          )}
          {draft.photos.map((photo, i) => (
            <View key={`${photo}-${i}`}>
              <Photo photo={photo} label={`Photo ${i + 1}`} style={styles.photo} />
              <IconButton
                icon={X}
                size={18}
                label={`Retirer la photo ${i + 1}`}
                onPress={() => update({ photos: draft.photos.filter((_, n) => n !== i) })}
                style={[styles.remove, { backgroundColor: colors.surface }]}
              />
            </View>
          ))}
        </ScrollView>
      </View>
      <TextField
        label="Titre"
        placeholder="En quelques mots"
        maxLength={60}
        value={draft.title}
        onChangeText={(title) => update({ title })}
      />
      {questions.map(({ name, options, multiple }) => {
        const selected = draft.answers[name] ?? [];
        return (
          <Field key={name} label={multiple ? `${name} (plusieurs choix)` : name}>
            <Chips
              options={asOptions(options)}
              selected={selected}
              onToggle={(option) => {
                const others = selected.filter((value) => value !== option);
                const values = selected.includes(option)
                  ? others
                  : multiple
                    ? options.filter((value) => value === option || selected.includes(value))
                    : [option];
                update({ answers: { ...draft.answers, [name]: values } });
              }}
            />
          </Field>
        );
      })}
      <TextField
        label="Détails"
        placeholder="Ce qu'il faut faire, l'accès, ce qu'il faut savoir"
        multiline
        maxLength={600}
        value={draft.details}
        onChangeText={(details) => update({ details })}
      />
    </>
  );
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

export function WhenStep({ draft, update }: StepProps) {
  const { colors } = useTheme();
  return (
    <>
      <Calendar value={draft.day} onChange={(day) => update({ day })} />
      <View style={styles.group}>
        <AppText variant="h2">Heure souhaitée</AppText>
        <AppText variant="secondary" color="secondary">
          L'heure exacte se fixe plus tard, avec la personne choisie.
        </AppText>
        <View style={[styles.wheels, { backgroundColor: colors.fill }]}>
          <View style={[styles.band, { backgroundColor: colors.soft }]} />
          <Wheel
            label="Heure"
            values={HOURS}
            value={draft.hours}
            onChange={(hours) => update({ hours })}
          />
          <AppText variant="h1" accessibilityRole="text">
            h
          </AppText>
          <Wheel
            label="Minutes"
            values={MINUTES}
            value={draft.minutes}
            onChange={(minutes) => update({ minutes })}
            format={(minutes) => String(minutes).padStart(2, '0')}
          />
        </View>
      </View>
    </>
  );
}

export function WhereStep({ draft, update }: StepProps) {
  const { colors } = useTheme();
  const [panel, setPanel] = useState<'closed' | 'list' | 'free'>('closed');
  const [free, setFree] = useState('');
  const { commune, village, point } = draft;
  const villages = COMMUNES[commune]?.villages ?? [];
  const isFree = village !== '' && !villages.includes(village);
  const choose = (name: string) => {
    // Un village écrit à la main mais déjà dans la liste reprend le nom de la liste.
    const known = villages.find((v) => normalize(v) === normalize(name));
    update({ village: known ?? name.trim() });
    setPanel('closed');
  };
  return (
    <>
      <CommuneField
        value={commune}
        onChange={(next) => {
          if (next === commune) return;
          const list = COMMUNES[next].villages;
          const only = list.length === 1 ? list[0] : '';
          update({ commune: next, village: only, point: null, landmarks: '' });
          if (!only) setPanel('list');
        }}
      />
      {commune !== '' && (
        <>
          <Field label="Village">
            <Tap
              accessibilityLabel={`Village : ${village || 'à choisir'}`}
              onPress={() => setPanel('list')}
              style={[styles.select, { backgroundColor: colors.fill }]}
            >
              <AppText
                variant="body"
                color={village ? 'text' : 'secondary'}
                style={styles.flex}
                numberOfLines={1}
              >
                {village || 'Choisir un village'}
              </AppText>
              <Icon icon={ChevronDown} size={20} color="secondary" />
            </Tap>
          </Field>
          <Field
            label="Le point exact"
            helper={
              point
                ? 'Touchez la carte pour déplacer le point.'
                : 'Touchez la carte pour placer le point.'
            }
          >
            <MapCard
              point={point ?? communeCenter(commune)}
              placed={point !== null}
              label={village || commune}
              onChange={(next) => update({ point: next })}
            />
          </Field>
          <TextField
            label="Repères"
            placeholder="Portail bleu, après la mosquée"
            maxLength={120}
            value={draft.landmarks}
            onChangeText={(landmarks) => update({ landmarks })}
          />
        </>
      )}
      <View style={styles.privacy}>
        <Icon icon={Lock} size={18} color="primary" />
        <AppText variant="small" color="secondary" style={styles.flex}>
          Les candidats voient la commune et le village, pour prévoir leur trajet. Le point exact et
          les repères restent cachés jusqu'au paiement.
        </AppText>
      </View>
      <Sheet
        open={panel !== 'closed'}
        onClose={() => setPanel('closed')}
        title={panel === 'free' ? 'Autre village' : 'Village'}
        footer={
          panel === 'free' && (
            <Button
              title="Valider"
              disabled={!free.trim()}
              onPress={() => {
                choose(free);
              }}
            />
          )
        }
      >
        {panel === 'free' ? (
          <TextField
            label="Nom du village"
            placeholder="Écrivez le nom"
            autoFocus
            maxLength={40}
            value={free}
            onChangeText={setFree}
            helper={`Il sera affiché avec la commune de ${commune}.`}
          />
        ) : (
          <View>
            {villages.map((name, i) => (
              <Row
                key={name}
                first={i === 0}
                title={name}
                right={
                  name === village ? <Icon icon={Check} size={20} color="primary" /> : <View />
                }
                onPress={() => choose(name)}
              />
            ))}
            <Row
              title={isFree ? `Autre : ${village}` : 'Autre'}
              right={<Icon icon={ChevronRight} size={20} color="secondary" />}
              onPress={() => {
                setFree(isFree ? village : '');
                setPanel('free');
              }}
            />
          </View>
        )}
      </Sheet>
    </>
  );
}

const pricings: { kind: Pricing['kind']; title: string; body: string }[] = [
  { kind: 'hourly', title: "À l'heure", body: "Chaque candidat propose son prix à l'heure." },
  {
    kind: 'fixed',
    title: 'Au forfait',
    body: 'Chaque candidat propose un prix pour tout le travail.',
  },
];

export function PriceStep({ draft, update }: StepProps) {
  const { colors } = useTheme();
  const { pricing } = draft;
  const hours = pricing.kind === 'hourly' ? pricing.hours : 0;
  const setHours = (next: number) => update({ pricing: { kind: 'hourly', hours: next } });
  return (
    <>
      <View accessibilityRole="radiogroup" style={styles.group}>
        {pricings.map(({ kind, title, body }) => {
          const selected = pricing.kind === kind;
          return (
            <Tap
              key={kind}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${title}. ${body}`}
              onPress={() =>
                !selected && update({ pricing: kind === 'fixed' ? { kind } : { kind, hours: 2 } })
              }
              style={[styles.choice, { backgroundColor: selected ? colors.soft : colors.fill }]}
            >
              <View
                style={[
                  styles.radio,
                  { borderColor: selected ? colors.primary : colors.secondary },
                ]}
              >
                {selected && <View style={[styles.bullet, { backgroundColor: colors.primary }]} />}
              </View>
              <View style={styles.flex}>
                <AppText variant="strong">{title}</AppText>
                <AppText variant="secondary" color="secondary">
                  {body}
                </AppText>
              </View>
            </Tap>
          );
        })}
      </View>
      {pricing.kind === 'hourly' && (
        <View style={styles.between}>
          <AppText variant="strong" style={styles.flex}>
            Nombre d'heures
          </AppText>
          <View style={[styles.stepper, { backgroundColor: colors.fill }]}>
            <View style={hours === 1 && styles.off}>
              <IconButton
                icon={Minus}
                size={20}
                color="primary"
                label="Une heure de moins"
                onPress={() => setHours(Math.max(1, hours - 1))}
              />
            </View>
            <AppText
              variant="strong"
              center
              accessibilityLiveRegion="polite"
              accessibilityLabel={plural(hours, 'heure')}
              style={styles.hours}
            >
              {hours} h
            </AppText>
            <View style={hours === MAX_HOURS && styles.off}>
              <IconButton
                icon={Plus}
                size={20}
                color="primary"
                label="Une heure de plus"
                onPress={() => setHours(Math.min(MAX_HOURS, hours + 1))}
              />
            </View>
          </View>
        </View>
      )}
    </>
  );
}

function EditButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Tap accessibilityLabel={`Modifier : ${label}`} onPress={onPress} style={styles.edit}>
      <AppText variant="label" color="primary">
        Modifier
      </AppText>
    </Tap>
  );
}

export function ReviewStep({ draft, edit }: { draft: Draft; edit: (step: number) => void }) {
  const { colors } = useTheme();
  const start = draftStart(draft);
  const { pricing } = draft;
  const lines = [
    { label: 'Service', value: categoryById(draft.category ?? 'other').name, step: 1 },
    { label: 'Précisions', value: answersSummary(draftAnswers(draft)), step: 2 },
    { label: 'Jour et heure', value: start ? formatWhen(start) : '', step: 3 },
    { label: 'Lieu', value: placeLabel(draft), step: 4 },
    {
      label: 'Prix',
      value:
        pricing.kind === 'hourly' ? `À l'heure, ${plural(pricing.hours, 'heure')}` : 'Au forfait',
      step: 5,
    },
  ];
  return (
    <View>
      {draft.photos.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bleed}
          contentContainerStyle={[styles.photos, styles.reviewPhotos]}
        >
          {draft.photos.map((photo, i) => (
            <Photo
              key={`${photo}-${i}`}
              photo={photo}
              label={`Photo ${i + 1}`}
              style={styles.large}
            />
          ))}
        </ScrollView>
      )}
      <View style={styles.summary}>
        <View style={styles.flex}>
          <AppText variant="h2">{draft.title}</AppText>
          {draft.details !== '' && <AppText color="secondary">{draft.details}</AppText>}
        </View>
        <EditButton label="Description" onPress={() => edit(2)} />
      </View>
      {lines.map(({ label, value, step }) => (
        <View key={label} style={[styles.line, { borderTopColor: colors.line }]}>
          <View style={styles.flex}>
            <AppText variant="small" color="secondary">
              {label}
            </AppText>
            <AppText style={styles.medium}>{value}</AppText>
          </View>
          <EditButton label={label} onPress={() => edit(step)} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  group: { gap: 10 },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  bleed: { marginHorizontal: -GUTTER, flexGrow: 0 },
  photos: { gap: 10, paddingHorizontal: GUTTER },
  photo: { width: 104, height: 104, borderRadius: radius.control },
  large: { width: 160, height: 120, borderRadius: radius.control },
  reviewPhotos: { paddingBottom: 16 },
  add: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 36,
    height: 36,
    minHeight: 36,
    borderRadius: 18,
  },
  wheels: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    borderRadius: radius.card,
  },
  band: {
    position: 'absolute',
    left: 8,
    right: 8,
    top: 44,
    height: 44,
    borderRadius: radius.inner,
  },
  select: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderRadius: radius.control,
  },
  privacy: { flexDirection: 'row', gap: 10 },
  choice: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.control,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bullet: { width: 10, height: 10, borderRadius: 5 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderRadius: radius.control,
  },
  hours: { minWidth: 52 },
  off: { opacity: 0.4 },
  edit: { justifyContent: 'center', paddingLeft: 12 },
  summary: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingBottom: 12 },
  line: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  medium: { fontWeight: '500' },
});
