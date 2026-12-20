import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type {
  Experience,
  ImageRef,
  JobberProfile,
  ProfileSection as Section,
} from '@/domain/types';
import { pickPhotos } from '@/hooks/photos';
import { useAction } from '@/hooks/use-action';
import { services } from '@/services';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';
import { Photo } from './avatar';
import { Button } from './button';
import { TextField } from './field';
import { Icon } from './icon';
import { IconButton } from './icon-button';
import { Camera, Check, X } from './icons';
import { PhotoViewer } from './photo-viewer';
import { ProfileSection } from './profile-parts';
import { Sheet } from './sheet';
import { Tap } from './tap';

interface SectionInfo {
  key: Section | 'experiences';
  title: string;
  empty: string;
  example: string;
}

const before: SectionInfo[] = [
  {
    key: 'commitments',
    title: 'Mes engagements',
    empty: 'Ce que vous promettez à vos clients.',
    example: 'Par exemple : je préviens en cas de retard',
  },
  {
    key: 'equipment',
    title: 'Équipement',
    empty: 'Aspirateur, tondeuse, véhicule ? Ajoutez ce que vous apportez.',
    example: 'Par exemple : tondeuse',
  },
];
const experiences: SectionInfo = {
  key: 'experiences',
  title: 'Expériences',
  empty: 'Racontez un travail déjà fait. La photo est facultative.',
  example: 'Par exemple : ménage de bureaux',
};
const after: SectionInfo[] = [
  {
    key: 'skills',
    title: 'Compétences',
    empty: 'Ajoutez ce que vous savez faire.',
    example: 'Par exemple : repassage',
  },
  {
    key: 'qualities',
    title: 'Qualités',
    empty: 'Ponctuel, organisé, souriant ? Dites-le.',
    example: 'Par exemple : organisé',
  },
  {
    key: 'languages',
    title: 'Langues',
    empty: 'Ajoutez les langues que vous parlez.',
    example: 'Par exemple : kibushi',
  },
  {
    key: 'trainings',
    title: 'Formations',
    empty: 'Un stage, un CAP, une formation courte ? Ajoutez-la.',
    example: 'Par exemple : CAP, 2022',
  },
  {
    key: 'certifications',
    title: 'Certifications',
    empty: 'Une habilitation ou un permis rassure les personnes qui cherchent.',
    example: 'Par exemple : permis B',
  },
];

function Remove({ name, onPress }: { name: string; onPress: () => void }) {
  return (
    <IconButton
      icon={X}
      size={20}
      color="secondary"
      label={`Retirer ${name}`}
      onPress={onPress}
      style={styles.remove}
    />
  );
}

/** Ajout d'un élément. Une expérience a aussi un lieu, une date et une photo. */
function AddSheet({
  section,
  onClose,
  onAdd,
}: {
  section: SectionInfo | null;
  onClose: () => void;
  onAdd: (item: Experience) => void;
}) {
  // Le titre reste affiché pendant que le panneau se ferme.
  const [shown, setShown] = useState(section);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [photo, setPhoto] = useState<ImageRef | undefined>();
  if (section && section !== shown) {
    setShown(section);
    setTitle('');
    setDetail('');
    setPhoto(undefined);
  }
  const add = () => {
    if (title.trim()) onAdd({ title: title.trim(), detail: detail.trim(), photo });
  };
  return (
    <Sheet
      open={section !== null}
      onClose={onClose}
      title={shown?.title ?? ''}
      footer={<Button title="Ajouter" disabled={!title.trim()} onPress={add} />}
    >
      <TextField
        hideLabel
        autoFocus
        label={shown?.title ?? ''}
        placeholder={shown?.example}
        maxLength={60}
        returnKeyType="done"
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={shown?.key === 'experiences' ? undefined : add}
      />
      {shown?.key === 'experiences' && (
        <>
          <TextField
            hideLabel
            label="Lieu et date"
            placeholder="Lieu et date (facultatif)"
            maxLength={60}
            value={detail}
            onChangeText={setDetail}
          />
          <Tap
            onPress={async () => {
              const [picked] = await pickPhotos();
              if (picked) setPhoto(picked);
            }}
            style={styles.addPhoto}
          >
            {photo && <Photo photo={photo} style={styles.thumb} />}
            <Icon icon={Camera} size={22} color="primary" />
            <AppText variant="label" color="primary">
              {photo ? 'Changer la photo' : 'Ajouter une photo (facultatif)'}
            </AppText>
          </Tap>
        </>
      )}
    </Sheet>
  );
}

/** Sections du profil jobber : ajouter à tout moment, retirer en mode modification. */
export function JobberSections({
  profile: stored,
  editing,
}: {
  profile: JobberProfile;
  editing: boolean;
}) {
  const { colors } = useTheme();
  const [adding, setAdding] = useState<SectionInfo | null>(null);
  const [photo, setPhoto] = useState<ImageRef | null>(null);
  const save = useAction(services.profile.updateJobber, {
    onSuccess: () => setAdding(null),
    untilFresh: true,
  });
  // Deux retraits rapides de suite partent bien de la liste déjà modifiée.
  const profile = save.isPending ? { ...stored, ...save.variables } : stored;

  const add = (item: Experience) => {
    if (!adding) return;
    if (adding.key === 'experiences') {
      save.mutate({ experiences: [...profile.experiences, item] });
      return;
    }
    const items = profile[adding.key];
    if (items.includes(item.title)) setAdding(null);
    else save.mutate({ [adding.key]: [...items, item.title] });
  };
  const addTo = (section: SectionInfo) => ({
    label: 'Ajouter',
    hint: `Ajouter : ${section.title}`,
    onPress: () => setAdding(section),
  });

  const listOf = (section: SectionInfo) => {
    const key = section.key as Section;
    const items = profile[key];
    const remove = (item: string) => save.mutate({ [key]: items.filter((x) => x !== item) });
    const checks = key === 'commitments';
    return (
      <ProfileSection key={key} title={section.title} action={addTo(section)}>
        {items.length === 0 && <AppText color="secondary">{section.empty}</AppText>}
        <View style={checks ? styles.checks : styles.chips}>
          {items.map((item) =>
            checks ? (
              <View key={item} style={styles.check}>
                <Icon icon={Check} size={20} color="successText" />
                <AppText style={styles.flex}>{item}</AppText>
                {editing && <Remove name={item} onPress={() => remove(item)} />}
              </View>
            ) : (
              <View key={item} style={[styles.chip, { backgroundColor: colors.fill }]}>
                <AppText style={styles.shrink}>{item}</AppText>
                {editing && <Remove name={item} onPress={() => remove(item)} />}
              </View>
            ),
          )}
        </View>
      </ProfileSection>
    );
  };

  return (
    <>
      {before.map(listOf)}
      <ProfileSection title={experiences.title} action={addTo(experiences)}>
        {profile.experiences.length === 0 && (
          <AppText color="secondary">{experiences.empty}</AppText>
        )}
        <View>
          {profile.experiences.map((item, i) => (
            <View
              key={`${item.title}${i}`}
              style={[
                styles.experience,
                i > 0 && { borderTopWidth: 1, borderTopColor: colors.line },
              ]}
            >
              <View style={styles.flex}>
                <AppText variant="strong">{item.title}</AppText>
                {item.detail !== '' && (
                  <AppText variant="secondary" color="secondary">
                    {item.detail}
                  </AppText>
                )}
              </View>
              {item.photo && (
                <Tap
                  accessibilityLabel={`Voir la photo : ${item.title}`}
                  onPress={() => setPhoto(item.photo ?? null)}
                >
                  <Photo photo={item.photo} style={styles.thumb} />
                </Tap>
              )}
              {editing && (
                <Remove
                  name={item.title}
                  onPress={() =>
                    save.mutate({ experiences: profile.experiences.filter((x) => x !== item) })
                  }
                />
              )}
            </View>
          ))}
        </View>
      </ProfileSection>
      {after.map(listOf)}
      <AddSheet section={adding} onClose={() => setAdding(null)} onAdd={add} />
      <PhotoViewer photo={photo} onClose={() => setPhoto(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  shrink: { flexShrink: 1 },
  checks: { gap: 4 },
  check: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.control,
  },
  remove: { marginRight: -14 },
  experience: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  thumb: { width: 48, height: 48, borderRadius: radius.inner },
  addPhoto: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
