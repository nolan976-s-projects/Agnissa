import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Photo } from '@/components/avatar';
import { Badge, badgeOf } from '@/components/badge';
import { Button } from '@/components/button';
import { FloatingHeader } from '@/components/floating-header';
import { Icon, type IconProps } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import {
  Check,
  Heart,
  Lock,
  MessageCircle,
  Share,
  ShieldCheck,
  Star,
  Wrench,
} from '@/components/icons';
import { ContactBan } from '@/components/legal-warning';
import { PhotoHero } from '@/components/photo-hero';
import { PhotoViewer } from '@/components/photo-viewer';
import { ReviewRow, ReviewSheet } from '@/components/reviews';
import { Row } from '@/components/row';
import { Footer, Screen } from '@/components/screen';
import { Shade } from '@/components/shade';
import { ShareSheet } from '@/components/share-sheet';
import { PageStates } from '@/components/states';
import { Tap } from '@/components/tap';
import { toast } from '@/components/toast';
import { canBeChosen } from '@/domain/booking';
import { placeLabel } from '@/domain/communes';
import { formatPrice, formatRating, formatTenure, formatWhen, ofName } from '@/domain/format';
import type { ImageRef } from '@/domain/types';
import { openWithAccount, useAccount } from '@/hooks/use-account';
import { useAction } from '@/hooks/use-action';
import { services, type PersonView } from '@/services';
import { GUTTER, radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const HERO = 420;

function Stat({ value, label, star }: { value: string; label: string; star?: boolean }) {
  return (
    <View style={styles.stat} accessible>
      <View style={styles.statValue}>
        <AppText variant="h2" accessibilityRole="text" numberOfLines={1}>
          {value}
        </AppText>
        {star && <Icon icon={Star} size={17} color="primary" filled />}
      </View>
      <AppText variant="small" color="secondary" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.part, { borderTopColor: colors.line }]}>
      <AppText variant="h2">{title}</AppText>
      {children}
    </View>
  );
}

function Bullets({
  items,
  icon,
  color,
}: {
  items: string[];
  icon: IconProps['icon'];
  color: IconProps['color'];
}) {
  return (
    <View style={styles.bullets}>
      {items.map((item) => (
        <View key={item} style={styles.bullet}>
          <Icon icon={icon} size={20} color={color} />
          <AppText style={styles.flex}>{item}</AppText>
        </View>
      ))}
    </View>
  );
}

function JobberSections({
  person,
  onPhoto,
}: {
  person: PersonView;
  onPhoto: (photo: ImageRef) => void;
}) {
  const { colors } = useTheme();
  const { jobber } = person;
  if (!jobber) return null;
  const skills = [...jobber.skills, ...jobber.qualities, ...jobber.languages];
  return (
    <>
      {jobber.commitments.length > 0 && (
        <Part title="Engagements">
          <Bullets items={jobber.commitments} icon={Check} color="successText" />
        </Part>
      )}
      {person.services.length > 0 && (
        <Part title="Annonces en cours">
          <View>
            {person.services.map((service, i) => (
              <Row
                key={service.id}
                first={i === 0}
                title={service.title}
                subtitle={service.description}
                value={formatPrice(service.price, service.pricing)}
              />
            ))}
          </View>
        </Part>
      )}
      {jobber.equipment.length > 0 && (
        <Part title="Équipement">
          <Bullets items={jobber.equipment} icon={Wrench} color="primary" />
        </Part>
      )}
      {jobber.experiences.length > 0 && (
        <Part title="Expériences">
          <View>
            {jobber.experiences.map(({ title, detail, photo }, i) => (
              <Row
                key={title}
                first={i === 0}
                title={title}
                subtitle={detail}
                right={
                  photo && (
                    <Tap
                      accessibilityLabel={`Voir la photo : ${title}`}
                      onPress={() => onPhoto(photo)}
                    >
                      <Photo photo={photo} style={styles.thumb} />
                    </Tap>
                  )
                }
              />
            ))}
          </View>
        </Part>
      )}
      {(jobber.trainings.length > 0 || jobber.certifications.length > 0) && (
        <Part title="Formations et certifications">
          <Bullets
            items={[...jobber.trainings, ...jobber.certifications]}
            icon={Check}
            color="primary"
          />
        </Part>
      )}
      {skills.length > 0 && (
        <Part title="Compétences et langues">
          <View style={styles.skills}>
            {skills.map((skill) => (
              <View key={skill} style={[styles.skill, { backgroundColor: colors.fill }]}>
                <AppText>{skill}</AppText>
              </View>
            ))}
          </View>
        </Part>
      )}
    </>
  );
}

/** Ce qu'on peut faire depuis ce profil, selon ce qu'on a déjà payé et d'où l'on vient. */
function Actions({ person, application }: { person: PersonView; application?: string }) {
  const paid = person.conversationId;
  const listing = person.listings[0];
  const blocked = application !== undefined && !canBeChosen(person.identity);
  const action: { title: string; go: () => void } | null = application
    ? {
        title: 'Choisir',
        go: () =>
          router.push({ pathname: '/prestataire/checkout/[id]', params: { id: application } }),
      }
    : person.jobber
      ? {
          title: 'Proposer un job',
          go: () =>
            openWithAccount('publish', {
              pathname: '/prestataire/publish',
              params: { invite: person.id },
            }),
        }
      : listing && !listing.applied
        ? {
            title: 'Candidater',
            go: () =>
              openWithAccount('apply', {
                pathname: '/jobber/apply/[id]',
                params: { id: listing.id },
              } as Href),
          }
        : null;
  return (
    <Footer>
      {!paid && (
        <>
          <View style={styles.locked}>
            <Icon icon={Lock} size={16} color="primary" />
            <AppText variant="small" style={styles.bold}>
              La messagerie s'ouvre après le paiement
            </AppText>
          </View>
          <ContactBan />
        </>
      )}
      {blocked ? (
        <Button disabled title="Identité à vérifier" />
      ) : (
        action && (
          <Button
            variant={paid ? 'secondary' : 'primary'}
            title={action.title}
            onPress={action.go}
          />
        )
      )}
      {paid && (
        <Button
          icon={MessageCircle}
          title={`Écrire à ${person.name}`}
          onPress={() => router.push({ pathname: '/conversation/[id]', params: { id: paid } })}
        />
      )}
    </Footer>
  );
}

export default function Person() {
  const { colors } = useTheme();
  const { id, application } = useLocalSearchParams<{ id: string; application?: string }>();
  const query = useQuery({ queryKey: ['person', id], queryFn: () => services.jobbers.person(id) });
  const me = useAccount()?.user.id;
  const [scrolled, setScrolled] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [allReviews, setAllReviews] = useState(false);
  const [photo, setPhoto] = useState<ImageRef | null>(null);
  const person = query.data;
  const follow = useAction((favorite: boolean) => services.jobbers.setFavorite(id, favorite), {
    untilFresh: true,
  });
  if (!person) {
    return (
      <Screen>
        <PageStates query={query} errorTitle="Impossible d'afficher le profil" />
      </Screen>
    );
  }
  const { jobber } = person;
  // Pendant l'enregistrement, on montre déjà le nouvel état.
  const favorite = follow.isPending ? follow.variables : person.favorite;
  const toggle = () => {
    const next = !favorite;
    follow.mutate(next);
    if (jobber) toast(next ? `${person.name} est dans vos favoris` : 'Retiré de vos favoris');
    else {
      toast(
        next
          ? `Vous suivez ${person.name}, ses annonces vous seront signalées`
          : `Vous ne suivez plus ${person.name}`,
      );
    }
  };
  const portrait = jobber?.portrait ?? person.avatar;
  const bio = jobber?.bio ?? person.prestataire?.bio;
  const rating = formatRating(person.rating);
  const badge = badgeOf(person);
  const title = (
    <View style={styles.overlay}>
      <Shade />
      <View style={styles.flex}>
        <AppText variant="h1" color="onAccent" style={styles.name}>
          {person.name}
        </AppText>
        <Badge
          onAccent
          label={!jobber && badge === 'Vérifié' ? 'Particulier' : badge}
          style={styles.badge}
        />
        <AppText variant="strong" color="onAccent">
          {jobber?.trade ?? 'Prestataire'}
        </AppText>
      </View>
      {jobber && (
        <View style={styles.price}>
          <AppText variant="strong" color="accentStrong">
            {formatPrice(jobber.hourlyRate, 'hourly')}
          </AppText>
        </View>
      )}
    </View>
  );
  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScrollView
        scrollEventThrottle={32}
        onScroll={({ nativeEvent }) => {
          const past = nativeEvent.contentOffset.y > HERO - 100;
          if (past !== scrolled) setScrolled(past);
        }}
      >
        {portrait ? (
          <PhotoHero photo={portrait} height={HERO} label={`Photo ${ofName(person.name)}`}>
            {title}
          </PhotoHero>
        ) : (
          <View style={[styles.empty, { backgroundColor: colors.soft }]}>
            <AppText color="primary" style={styles.initial} maxFontSizeMultiplier={1}>
              {person.name.charAt(0)}
            </AppText>
            {title}
          </View>
        )}
        <View style={styles.body}>
          <View
            style={[styles.stats, { backgroundColor: colors.surface, borderColor: colors.line }]}
          >
            <Stat value={String(person.rating.count)} label="Avis" />
            <View style={[styles.divider, { backgroundColor: colors.line }]} />
            <Stat value={rating ?? 'Nouveau'} label="Note sur 5" star={rating !== null} />
            <View style={[styles.divider, { backgroundColor: colors.line }]} />
            <Stat value={formatTenure(person.memberSince)} label="sur Agnissa" />
          </View>
          <View style={[styles.identity, { borderColor: colors.line }]}>
            <View style={[styles.shield, { backgroundColor: colors.fill }]}>
              <Icon icon={ShieldCheck} size={22} color="primary" />
            </View>
            <View style={styles.flex}>
              <AppText variant="strong">
                {person.isCompany
                  ? 'Entreprise vérifiée'
                  : person.identity === 'verified'
                    ? 'Identité vérifiée'
                    : 'Identité non vérifiée'}
              </AppText>
              <AppText variant="secondary" color="secondary">
                {placeLabel(person.place)}
              </AppText>
            </View>
          </View>
          {bio ? (
            <View style={styles.about}>
              <AppText variant="h2">À propos</AppText>
              <AppText>{bio}</AppText>
            </View>
          ) : null}
          <JobberSections person={person} onPhoto={setPhoto} />
          {!jobber && person.listings.length > 0 && (
            <Part title="Annonces en cours">
              <View>
                {person.listings.map((listing, i) => (
                  <Row
                    key={listing.id}
                    first={i === 0}
                    photo={listing.photos[0] ?? ''}
                    title={listing.title}
                    subtitle={formatWhen(listing.startsAt)}
                    onPress={() =>
                      router.push({ pathname: '/jobber/listing/[id]', params: { id: listing.id } })
                    }
                  />
                ))}
              </View>
            </Part>
          )}
          <View style={[styles.reviews, { borderTopColor: colors.line }]}>
            <View style={styles.reviewsHead}>
              <AppText variant="h2">Avis reçus</AppText>
              {person.reviews.length > 2 && (
                <Tap
                  accessibilityLabel="Voir tous les avis"
                  onPress={() => setAllReviews(true)}
                  style={styles.all}
                >
                  <AppText variant="label" color="primary">
                    Voir tout
                  </AppText>
                </Tap>
              )}
            </View>
            {person.reviews.length > 0 ? (
              <View style={styles.bleed}>
                <ReviewRow reviews={person.reviews} />
              </View>
            ) : (
              <AppText color="secondary">Les avis arriveront après sa première prestation.</AppText>
            )}
          </View>
        </View>
      </ScrollView>
      <FloatingHeader title={person.name} solid={scrolled}>
        <IconButton
          icon={Share}
          size={21}
          label="Partager le profil"
          onPress={() => setSharing(true)}
        />
        {id !== me && (
          <IconButton
            icon={Heart}
            size={22}
            color="primary"
            filled={favorite}
            label={
              jobber
                ? favorite
                  ? 'Retirer des favoris'
                  : 'Ajouter aux favoris'
                : `${favorite ? 'Ne plus suivre' : 'Suivre'} ${person.name}`
            }
            onPress={toggle}
          />
        )}
      </FloatingHeader>
      {id !== me && <Actions person={person} application={application} />}
      <ShareSheet
        open={sharing}
        onClose={() => setSharing(false)}
        title="Partager le profil"
        path={`/person/${id}`}
        text={`${person.name} sur Agnissa :`}
      />
      <ReviewSheet
        reviews={person.reviews}
        open={allReviews}
        onClose={() => setAllReviews(false)}
      />
      <PhotoViewer photo={photo} onClose={() => setPhoto(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  bold: { flex: 1, fontWeight: '600' },
  empty: { height: HERO, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 140, lineHeight: 168, fontWeight: '700' },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    paddingTop: 96,
    paddingHorizontal: GUTTER,
    paddingBottom: 54,
  },
  name: { fontSize: 30, lineHeight: 36 },
  badge: { marginTop: 2, marginBottom: 4 },
  price: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  body: {
    zIndex: 2,
    gap: 24,
    marginTop: -38,
    paddingHorizontal: GUTTER,
    paddingBottom: 28,
  },
  stats: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.card,
  },
  stat: { flex: 1, alignItems: 'center', paddingHorizontal: 4, paddingVertical: 12 },
  statValue: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  divider: { width: 1, height: 44 },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: -8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  shield: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  about: { gap: 8 },
  part: { gap: 12, paddingTop: 24, borderTopWidth: 1 },
  bullets: { gap: 10 },
  bullet: { flexDirection: 'row', gap: 12 },
  thumb: { width: 48, height: 48, borderRadius: radius.inner },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skill: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.control,
  },
  reviews: { gap: 8, paddingTop: 14, borderTopWidth: 1 },
  reviewsHead: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  all: { justifyContent: 'center' },
  bleed: { marginHorizontal: -GUTTER },
  locked: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
