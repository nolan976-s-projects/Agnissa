import { communeCenter } from '@/domain/communes';
import { netForJobber } from '@/domain/fees';
import { mayotteDate, mayotteParts } from '@/domain/format';
import type {
  Application,
  AppNotification,
  Booking,
  CategoryId,
  JobberProfile,
  Listing,
  Message,
  PrestataireProfile,
  Pricing,
  Review,
  Service,
  Transaction,
  User,
} from '@/domain/types';

import { ME, seedPeople } from './people';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Évènement simulé : ce que ferait l'autre personne, ou l'équipe Agnissa, un peu plus tard. */
export type DemoEvent = { id: string; at: string } & (
  | { type: 'applications'; listingId: string }
  | { type: 'choose'; applicationId: string }
  | { type: 'reply'; bookingId: string; text: string }
  | { type: 'finish'; bookingId: string }
  | { type: 'validate'; bookingId: string }
  | { type: 'identity' }
  | { type: 'pro' }
);

export interface DemoDb {
  /** Coordonnées du compte connecté. `null` tant que l'inscription n'est pas faite. */
  contact: { phone: string; email: string } | null;
  iban: string;
  users: User[];
  jobbers: JobberProfile[];
  prestataires: PrestataireProfile[];
  listings: Listing[];
  services: Service[];
  applications: Application[];
  bookings: Booking[];
  messages: Message[];
  reviews: Review[];
  transactions: Transaction[];
  notifications: AppNotification[];
  savedListings: string[];
  favorites: string[];
  /** Dernière lecture de chaque conversation par l'utilisateur connecté. */
  lastRead: Record<string, string>;
  events: DemoEvent[];
  /** Galerie des états : simule un compte proche du plafond, ou au plafond. */
  activity: 'normal' | 'warning' | 'reached';
}

const hourly = (hours: number): Pricing => ({ kind: 'hourly', hours });
const fixed: Pricing = { kind: 'fixed' };

/** Construit une démo cohérente autour de la date du jour. */
export function createSeed(now = new Date()): DemoDb {
  const today = mayotteParts(now);
  const iso = (ms: number) => new Date(now.getTime() + ms).toISOString();
  const onDay = (offset: number, hours: number, minutes = 0) =>
    mayotteDate(today.year, today.month, today.day + offset, hours, minutes).toISOString();
  /** Prochain jour de la semaine (0 = dimanche), au moins deux jours plus tard. */
  const next = (weekday: number, hours: number) => {
    const offset = ((weekday - today.weekday - 2 + 14) % 7) + 2;
    return onDay(offset, hours);
  };

  const { users, jobbers, prestataires } = seedPeople(now);
  const listings: Listing[] = [];
  const bookings: Booking[] = [];
  const messages: Message[] = [];
  const reviews: Review[] = [];
  const transactions: Transaction[] = [];

  const addListing = (
    id: string,
    authorId: string,
    category: CategoryId,
    title: string,
    startsAt: string,
    pricing: Pricing,
    [village, commune]: [string, string],
    rest: Partial<Listing> = {},
  ) => {
    const center = communeCenter(commune);
    const shift = ((id.length * 7 + title.length * 3) % 10) / 1500;
    listings.push({
      id,
      authorId,
      category,
      title,
      details: '',
      photos: [],
      answers: [],
      startsAt,
      pricing,
      place: { commune, village },
      exact: {
        point: { latitude: center.latitude + shift / 2, longitude: center.longitude - shift },
        landmarks: '',
      },
      status: 'published',
      createdAt: iso(-DAY),
      ...rest,
    });
  };

  const addBooking = (
    id: string,
    jobberId: string,
    prestataireId: string,
    price: number,
    status: Booking['status'],
    rest: Partial<Booking> = {},
  ) => {
    const listing = listings.find((l) => l.id === id)!;
    listing.status = status === 'released' ? 'closed' : 'booked';
    const paidAt = new Date(Math.min(Date.parse(listing.startsAt), now.getTime()) - 2 * DAY);
    bookings.push({
      id,
      listingId: id,
      jobberId,
      prestataireId,
      price,
      status,
      paidAt: paidAt.toISOString(),
      ...rest,
    });
  };

  const say = (bookingId: string, minutesAgo: number, message: Partial<Message>) =>
    messages.push({
      id: `${bookingId}-m${messages.length}`,
      bookingId,
      kind: message.senderId ? (message.voice ? 'voice' : 'text') : 'system',
      text: '',
      createdAt: iso(-minutesAgo * 60_000),
      ...message,
    });

  // --- Annonces des autres, visibles en mode jobber -------------------------------------------
  addListing(
    'appartement',
    'echati',
    'cleaning',
    "Ménage d'un appartement T3",
    next(6, 9),
    hourly(3),
    ['Cavani', 'Mamoudzou'],
    {
      details:
        "Je cherche quelqu'un pour nettoyer mon appartement avant l'arrivée de ma famille. Les produits et le balai sont sur place.",
      photos: ['living-room', 'kitchen', 'bathroom'],
      answers: [
        { name: 'Logement', values: ['T3'] },
        { name: 'À faire', values: ['Sols', 'Cuisine', 'Salle de bain'] },
        { name: 'Matériel', values: ['Sur place'] },
      ],
      createdAt: iso(-2 * HOUR),
    },
  );
  addListing(
    'jardin',
    'daoud',
    'garden',
    'Tondre un jardin',
    next(1, 8),
    hourly(2),
    ['Trévani', 'Koungou'],
    {
      details:
        "L'herbe a beaucoup poussé avec les pluies. La tondeuse est sur place, avec de l'essence.",
      photos: ['garden'],
      answers: [
        { name: 'Surface', values: ['Moyenne'] },
        { name: 'À faire', values: ['Tondre'] },
        { name: 'Matériel', values: ['Sur place'] },
      ],
    },
  );
  addListing(
    'bureaux',
    'jacaranda',
    'cleaning',
    'Nettoyer des bureaux',
    next(4, 17),
    hourly(2),
    ['Kawéni', 'Mamoudzou'],
    {
      details:
        'Nous cherchons une personne pour nettoyer nos bureaux après la fermeture : sols, poussière et coin cuisine.',
      photos: ['offices'],
      answers: [
        { name: 'Surface', values: ['80 m²'] },
        { name: 'À faire', values: ['Sols', 'Poussière', 'Coin cuisine'] },
        { name: 'Matériel', values: ['Sur place'] },
      ],
    },
  );
  addListing(
    'cartons',
    'zaina',
    'moving',
    'Porter des cartons',
    next(3, 8),
    hourly(4),
    ['Combani', 'Tsingoni'],
    {
      details:
        "Je déménage. Il faut descendre les cartons du premier étage jusqu'au camion, garé devant l'immeuble.",
      photos: ['boxes'],
      answers: [
        { name: 'Étage', values: ['1er'] },
        { name: 'À porter', values: ['Cartons'] },
        { name: 'Véhicule', values: ['Sur place'] },
      ],
      createdAt: iso(-5 * HOUR),
    },
  );
  addListing(
    'armoire',
    'ibrahim',
    'handywork',
    'Monter une armoire',
    next(0, 10),
    fixed,
    ['Labattoir', 'Dzaoudzi'],
    {
      details:
        "L'armoire est livrée, il faut la monter dans la chambre. La notice est dans le carton.",
      photos: ['wardrobe'],
      answers: [
        { name: 'À faire', values: ['Monter'] },
        { name: 'Outils', values: ['À apporter'] },
      ],
    },
  );
  addListing(
    'tresses',
    'moina',
    'hair',
    'Tresses pour un mariage',
    next(5, 14),
    fixed,
    ['Mangajou', 'Sada'],
    {
      details:
        'Je cherche une personne pour me coiffer chez moi, le matin du mariage de ma cousine. Les mèches sont sur place.',
      photos: ['braids'],
      answers: [
        { name: 'Pour', values: ['Une personne'] },
        { name: 'Longueur des cheveux', values: ['Mi-longs'] },
        { name: 'Mèches', values: ['Sur place'] },
      ],
      createdAt: iso(-3 * HOUR),
    },
  );
  addListing(
    'vitres',
    'echati',
    'cleaning',
    'Laver les vitres du salon',
    next(2, 15),
    hourly(2),
    ['Cavani', 'Mamoudzou'],
    {
      details: 'Quatre grandes fenêtres et une baie vitrée, au rez-de-chaussée.',
      photos: ['living-room'],
      answers: [
        { name: 'Logement', values: ['T3'] },
        { name: 'À faire', values: ['Vitres'] },
        { name: 'Matériel', values: ['À apporter'] },
      ],
      createdAt: iso(-26 * HOUR),
    },
  );
  addListing(
    'maison-chiconi',
    'zaina',
    'cleaning',
    'Grand ménage avant une fête',
    next(5, 8),
    hourly(5),
    ['Sohoa', 'Chiconi'],
    {
      details:
        "Une maison à préparer avant l'arrivée des invités : cuisine, deux chambres, terrasse.",
      photos: ['kitchen', 'bathroom'],
      answers: [
        { name: 'Logement', values: ['T4 et plus'] },
        { name: 'À faire', values: ['Sols', 'Cuisine', 'Salle de bain', 'Vitres'] },
        { name: 'Matériel', values: ['Sur place'] },
      ],
      createdAt: iso(-30 * HOUR),
    },
  );
  addListing(
    'terrain',
    'ibrahim',
    'garden',
    'Débroussailler un terrain',
    next(4, 7),
    hourly(3),
    ['Iloni', 'Dembéni'],
    {
      details: 'Un petit terrain en pente. Il faut venir avec une débroussailleuse.',
      photos: ['garden'],
      answers: [
        { name: 'Surface', values: ['Grande'] },
        { name: 'À faire', values: ['Débroussailler', 'Ramasser'] },
        { name: 'Matériel', values: ['À apporter'] },
      ],
      createdAt: iso(-8 * HOUR),
    },
  );
  addListing(
    'nattes',
    'moina',
    'hair',
    'Nattes pour deux enfants',
    next(6, 15),
    fixed,
    ['Sada', 'Sada'],
    {
      details: 'Mes deux filles ont 6 et 9 ans. Un modèle simple, qui tient deux semaines.',
      photos: ['braids'],
      answers: [
        { name: 'Pour', values: ['Deux'] },
        { name: 'Longueur des cheveux', values: ['Longs'] },
        { name: 'Mèches', values: ['À apporter'] },
      ],
      createdAt: iso(-50 * HOUR),
    },
  );
  addListing(
    'meubles',
    'daoud',
    'moving',
    'Déplacer un canapé et un frigo',
    next(6, 10),
    fixed,
    ['Pamandzi', 'Pamandzi'],
    {
      details: 'Du rez-de-chaussée au premier étage, par un escalier large.',
      photos: ['boxes'],
      answers: [
        { name: 'Étage', values: ['1er'] },
        { name: 'À porter', values: ['Meubles', 'Électroménager'] },
        { name: 'Véhicule', values: ['Sur place'] },
      ],
      createdAt: iso(-20 * HOUR),
    },
  );
  addListing(
    'etagere',
    'jacaranda',
    'handywork',
    'Fixer des étagères au bureau',
    next(2, 9),
    hourly(2),
    ['Kawéni', 'Mamoudzou'],
    {
      details: 'Six étagères à fixer sur un mur en béton. Les étagères sont déjà là.',
      photos: ['offices'],
      answers: [
        { name: 'À faire', values: ['Fixer'] },
        { name: 'Outils', values: ['À apporter'] },
      ],
      createdAt: iso(-12 * HOUR),
    },
  );
  addListing(
    'peinture',
    'ibrahim',
    'handywork',
    'Repeindre une chambre',
    next(1, 8),
    fixed,
    ['Acoua', 'Acoua'],
    {
      details: 'Une chambre de 12 m². La peinture blanche est achetée, les murs sont prêts.',
      photos: ['wardrobe'],
      answers: [
        { name: 'À faire', values: ['Peindre'] },
        { name: 'Outils', values: ['Sur place'] },
      ],
      createdAt: iso(-40 * HOUR),
    },
  );

  // --- Nassim jobber : prestation à venir, historique et portefeuille -------------------------
  addListing(
    't2',
    'ibrahim',
    'cleaning',
    "Ménage d'un logement T2",
    next(6, 14),
    hourly(3),
    ['Labattoir', 'Dzaoudzi'],
    { photos: ['kitchen'], details: 'Sols, cuisine et salle de bain.' },
  );
  listings.at(-1)!.exact.landmarks = "Portail vert, à côté de l'école";
  addBooking('t2', ME, 'ibrahim', 4500, 'paid', { paidAt: iso(-3 * HOUR) });
  say('t2', 175, {
    text: 'Ibrahim vous a choisi et a payé. Le lieu exact et les repères sont maintenant visibles.',
  });
  say('t2', 120, { senderId: ME, text: 'Bonjour et merci. Je serai là samedi à 14 h.' });
  say('t2', 70, { senderId: 'ibrahim', voice: { uri: null, seconds: 12 } });
  say('t2', 69, { senderId: 'ibrahim', text: "C'est le portail vert, à côté de l'école." });

  const clients = ['echati', 'daoud', 'zaina', 'ibrahim'];
  const past = (
    id: string,
    client: string,
    title: string,
    daysAgo: number,
    pricing: Pricing,
    price: number,
    place: [string, string],
    photo: string,
  ) => {
    addListing(id, client, 'cleaning', title, onDay(-daysAgo, 9), pricing, place, {
      photos: [photo],
      createdAt: iso(-(daysAgo + 4) * DAY),
    });
    const releasedAt = onDay(-daysAgo, 18);
    addBooking(id, ME, client, price, 'released', { doneAt: onDay(-daysAgo, 13), releasedAt });
    transactions.push({
      id: `t-${id}`,
      userId: ME,
      kind: 'earning',
      label: title,
      amount: netForJobber(price),
      bookingId: id,
      createdAt: releasedAt,
    });
    reviews.push({
      id: `r-${id}-me`,
      bookingId: id,
      authorId: ME,
      subjectId: client,
      subjectMode: 'prestataire',
      rating: 5,
      comment: '',
      createdAt: releasedAt,
    });
  };
  past(
    'h-studio',
    'daoud',
    "Ménage d'un studio",
    8,
    hourly(4),
    6000,
    ['Kawéni', 'Mamoudzou'],
    'bathroom',
  );
  past(
    'h-repassage',
    'echati',
    'Repassage',
    15,
    hourly(2),
    3000,
    ['Cavani', 'Mamoudzou'],
    'living-room',
  );
  past(
    'h-travaux',
    'zaina',
    'Ménage après travaux',
    21,
    fixed,
    9000,
    ['Passamaïnty', 'Mamoudzou'],
    'kitchen',
  );
  say('h-studio', 10 * 24 * 60, { text: 'Daoud vous a choisi et a payé.' });
  say('h-studio', 9 * 24 * 60, { senderId: ME, voice: { uri: null, seconds: 8 } });
  say('h-studio', 8 * 24 * 60 - 300, {
    senderId: 'daoud',
    text: 'Merci beaucoup, tout est impeccable.',
  });

  // Vingt prestations plus anciennes (prix en euros), pour que les totaux du portefeuille soient vrais.
  const older = [60, 45, 75, 30, 60, 45, 90, 30, 60, 45, 75, 45, 60, 30, 90, 45, 60, 45, 60, 75];
  const titles = ["Ménage d'un appartement", 'Ménage et repassage', 'Nettoyage de vitres'];
  const photos = ['living-room', 'kitchen', 'bathroom'];
  older.forEach((euros, i) =>
    past(
      `h-${i}`,
      clients[i % clients.length],
      titles[i % titles.length],
      34 + i * 15,
      hourly(euros / 15),
      euros * 100,
      [
        ['Cavani', 'Mamoudzou'],
        ['Trévani', 'Koungou'],
        ['Combani', 'Tsingoni'],
        ['Labattoir', 'Dzaoudzi'],
      ][i % 4] as [string, string],
      photos[i % photos.length],
    ),
  );
  const withdraw = (daysAgo: number, amount: number) =>
    transactions.push({
      id: `w-${daysAgo}`,
      userId: ME,
      kind: 'withdrawal',
      label: 'Retrait',
      amount: -amount,
      createdAt: onDay(-daysAgo, 10),
    });
  withdraw(12, 6000);
  withdraw(33, 40000);
  withdraw(120, 35000);
  withdraw(230, 31875);

  // --- Nassim prestataire : ses annonces, à toutes les étapes ---------------------------------
  addListing(
    'mere',
    ME,
    'cleaning',
    'Ménage chez ma mère',
    next(6, 9),
    hourly(3),
    ['Mangajou', 'Sada'],
    {
      details: 'La maison de ma mère : sols, cuisine et salle de bain. Elle sera là pour ouvrir.',
      photos: ['bathroom', 'kitchen'],
      answers: [
        { name: 'Logement', values: ['T3'] },
        { name: 'À faire', values: ['Sols', 'Cuisine', 'Salle de bain'] },
        { name: 'Matériel', values: ['Sur place'] },
      ],
      createdAt: iso(-28 * HOUR),
    },
  );
  listings.at(-1)!.exact.landmarks = 'Portail bleu, après la mosquée';

  addListing(
    'maison',
    ME,
    'cleaning',
    "Ménage d'une maison",
    new Date(Math.floor((now.getTime() - 5 * HOUR) / HOUR) * HOUR).toISOString(),
    hourly(3),
    ['Cavani', 'Mamoudzou'],
    { photos: ['kitchen'], details: 'Grand ménage de la maison.' },
  );
  listings.at(-1)!.exact.landmarks = 'Maison jaune, en face du terrain de foot';
  addBooking('maison', 'faiza', ME, 5400, 'done', { doneAt: iso(-2 * HOUR + 60_000) });
  say('maison', 2 * 24 * 60, {
    text: 'Vous avez choisi Faïza et payé. Le lieu exact et vos repères lui sont maintenant visibles.',
  });
  say('maison', 2 * 24 * 60 - 30, {
    senderId: 'faiza',
    text: 'Bonjour et merci. Je serai là à l’heure.',
  });
  say('maison', 2 * 24 * 60 - 60, { senderId: ME, voice: { uri: null, seconds: 9 } });
  say('maison', 2 * 24 * 60 - 70, { senderId: 'faiza', text: "C'est noté, à bientôt." });
  say('maison', 119, { senderId: 'faiza', text: "J'ai terminé, tout est rangé." });

  addListing(
    'pelouse',
    ME,
    'garden',
    'Tondre la pelouse',
    next(2, 8),
    hourly(2),
    ['Cavani', 'Mamoudzou'],
    { photos: ['garden'], details: "L'herbe est haute derrière la maison." },
  );
  listings.at(-1)!.exact.landmarks = 'Maison jaune, en face du terrain de foot';
  addBooking('pelouse', 'soilihi', ME, 2800, 'paid');
  say('pelouse', 26 * 60, {
    text: 'Vous avez choisi Soilihi et payé. Le lieu exact et vos repères lui sont maintenant visibles.',
  });
  say('pelouse', 25 * 60, {
    senderId: 'soilihi',
    text: 'Bonjour, je viens mardi à 8 h avec ma tondeuse.',
  });
  say('pelouse', 24.5 * 60, { senderId: ME, text: 'Parfait, le portail sera ouvert.' });
  say('pelouse', 24 * 60, { senderId: 'soilihi', voice: { uri: null, seconds: 8 } });

  addListing(
    'soeur',
    ME,
    'hair',
    'Tresses pour ma sœur',
    next(5, 10),
    fixed,
    ['Mangajou', 'Sada'],
    { photos: ['braids'], details: 'Des tresses longues, les mèches sont sur place.' },
  );
  listings.at(-1)!.exact.landmarks = 'Portail bleu, après la mosquée';
  addBooking('soeur', 'faiza', ME, 4500, 'paid');
  say('soeur', 30 * 60, {
    text: 'Vous avez choisi Faïza et payé. Le lieu exact et vos repères lui sont maintenant visibles.',
  });
  say('soeur', 29 * 60, {
    senderId: 'faiza',
    text: 'Bonjour, je serai là vendredi à 10 h avec mon matériel.',
  });

  addListing(
    'etagere-salon',
    ME,
    'handywork',
    'Fixer une étagère',
    onDay(-4, 9),
    hourly(1),
    ['Cavani', 'Mamoudzou'],
    { photos: ['wardrobe'], details: 'Une étagère à fixer dans le salon.' },
  );
  addBooking('etagere-salon', 'ansoir', ME, 1700, 'disputed', {
    doneAt: onDay(-4, 11),
    dispute: {
      reason: "Le travail n'est pas terminé",
      details: "L'étagère n'est pas droite et il manque deux vis.",
    },
  });
  say('etagere-salon', 5 * 24 * 60, { text: 'Vous avez choisi Ansoir et payé.' });
  say('etagere-salon', 4 * 24 * 60, {
    text: 'Vous avez signalé un problème. Votre argent reste gardé.',
  });

  addListing(
    'haie',
    ME,
    'garden',
    'Tailler une haie',
    onDay(-18, 8),
    hourly(2),
    ['Cavani', 'Mamoudzou'],
    { photos: ['garden'] },
  );
  addBooking('haie', 'soilihi', ME, 2800, 'released', {
    doneAt: onDay(-18, 10),
    releasedAt: onDay(-18, 12),
  });
  addListing(
    'studio',
    ME,
    'cleaning',
    "Ménage d'un studio",
    onDay(-32, 14),
    fixed,
    ['Kawéni', 'Mamoudzou'],
    { photos: ['bathroom'] },
  );
  addBooking('studio', 'faiza', ME, 4000, 'released', {
    doneAt: onDay(-32, 17),
    releasedAt: onDay(-32, 18),
  });

  // --- Avis avec commentaire ------------------------------------------------------------------
  const review = (
    subjectMode: Review['subjectMode'],
    subjectId: string,
    authorId: string,
    rating: number,
    comment: string,
    daysAgo: number,
    bookingId?: string,
  ) =>
    reviews.push({
      id: `r${reviews.length}`,
      subjectMode,
      subjectId,
      authorId,
      rating,
      comment,
      createdAt: onDay(-daysAgo, 19),
      ...(bookingId && { bookingId }),
    });
  review('jobber', ME, 'echati', 5, "Travail soigné, à l'heure.", 15, 'h-repassage');
  review('jobber', ME, 'daoud', 4, 'Sérieux, je referai appel à lui.', 8, 'h-studio');
  review('jobber', ME, 'zaina', 5, 'Très propre, il a même pensé aux placards.', 21, 'h-travaux');
  review('jobber', ME, 'ibrahim', 5, 'Ponctuel et discret. Je recommande.', 79, 'h-3');
  review(
    'jobber',
    ME,
    'echati',
    4,
    'Bon travail, un peu de retard mais il avait prévenu.',
    94,
    'h-4',
  );
  review(
    'prestataire',
    ME,
    'faiza',
    5,
    'Accueil agréable, tout était prêt à mon arrivée.',
    32,
    'studio',
  );
  review('prestataire', ME, 'soilihi', 4, 'Consignes claires et paiement rapide.', 18, 'haie');
  review('jobber', 'faiza', ME, 5, 'Studio impeccable, merci Faïza.', 32, 'studio');
  review('jobber', 'faiza', 'moina', 5, 'Tresses très propres, elles ont tenu un mois.', 40);
  review('jobber', 'faiza', 'zaina', 5, 'Rapide et agréable.', 55);
  review('jobber', 'faiza', 'echati', 5, 'Maison impeccable, merci Faïza.', 61);
  review('jobber', 'faiza', 'daoud', 5, 'Toujours souriante et très efficace.', 90);
  review('jobber', 'ansoir', 'ibrahim', 5, 'Armoire montée en une heure, rien ne bouge.', 24);
  review('jobber', 'ansoir', 'echati', 4, 'Bon travail, il a tout nettoyé après.', 47);
  review('jobber', 'rahma', 'moina', 5, 'Elle est douce avec les enfants.', 12);
  review('jobber', 'rahma', 'zaina', 5, 'Le modèle est exactement celui de la photo.', 70);
  review('jobber', 'toiha', 'daoud', 5, 'Terrain propre, déchets emportés.', 20);
  review('jobber', 'toiha', 'ibrahim', 4, 'Efficace, même sous la pluie.', 66);
  review('jobber', 'salima', 'echati', 5, 'Le repassage est parfait.', 28);
  review(
    'prestataire',
    'echati',
    'faiza',
    5,
    'Accueil agréable, tout était prêt à mon arrivée.',
    61,
  );
  review('prestataire', 'echati', 'ansoir', 4, 'Consignes claires et paiement rapide.', 47);
  review(
    'prestataire',
    'daoud',
    'toiha',
    5,
    "La tondeuse marchait bien, et il y avait de l'eau fraîche.",
    20,
  );
  review('prestataire', 'zaina', 'faiza', 5, 'Très bien organisée.', 55);
  review('prestataire', 'ibrahim', 'ansoir', 4, 'Bonne explication du travail à faire.', 24);

  const application = (
    listingId: string,
    jobberId: string,
    price: number,
    message: string,
    hoursAgo: number,
  ): Application => ({
    id: `a-${listingId}-${jobberId}`,
    listingId,
    jobberId,
    price,
    message,
    status: 'pending',
    createdAt: iso(-hoursAgo * HOUR),
  });

  return {
    contact: null,
    iban: 'FR7612345678901234567894821',
    users,
    jobbers,
    prestataires,
    listings,
    services: [
      {
        id: 's-menage',
        jobberId: ME,
        categories: ['cleaning'],
        title: "Ménage d'appartements",
        description: 'Sols, cuisine, salle de bain. Je peux apporter mon matériel.',
        pricing: 'hourly',
        price: 1500,
        online: true,
      },
      {
        id: 's-travaux',
        jobberId: ME,
        categories: ['cleaning'],
        title: 'Ménage après travaux',
        description: "Poussière, vitres et sols après un chantier, jusqu'à 60 m².",
        pricing: 'fixed',
        price: 9000,
        online: true,
      },
      {
        id: 's-meubles',
        jobberId: ME,
        categories: ['handywork'],
        title: 'Montage de petits meubles',
        description: 'Étagères, tables, commodes. Outils fournis.',
        pricing: 'hourly',
        price: 1600,
        online: false,
      },
      ...(
        [
          ['faiza', ['cleaning'], 'Ménage complet', 'Maison ou appartement', 'hourly', 1800],
          ['faiza', ['hair'], 'Tresses et vanilles', 'À domicile, le week-end', 'fixed', 4500],
          [
            'anli',
            ['cleaning', 'handywork'],
            'Ménage et petits travaux',
            'Montage de meubles, peinture',
            'hourly',
            1600,
          ],
          [
            'soilihi',
            ['garden'],
            'Entretien de jardin',
            'Tonte, taille, ramassage',
            'hourly',
            1400,
          ],
          [
            'ansoir',
            ['handywork'],
            'Montage et fixations',
            'Meubles, étagères, rideaux',
            'hourly',
            1700,
          ],
          ['rahma', ['hair'], 'Tresses à domicile', 'Nattes, vanilles, tresses', 'hourly', 2000],
          [
            'toiha',
            ['garden'],
            'Débroussaillage',
            'Avec remorque pour les déchets',
            'hourly',
            1900,
          ],
          ['bacar', ['moving'], 'Aide au déménagement', 'Cartons et meubles', 'hourly', 1500],
          [
            'salima',
            ['cleaning'],
            'Ménage et repassage',
            'Chaque semaine ou une fois',
            'hourly',
            1500,
          ],
        ] as [string, CategoryId[], string, string, Service['pricing'], number][]
      ).map(([jobberId, categories, title, description, pricing, price], i) => ({
        id: `s-${jobberId}-${i}`,
        jobberId,
        categories,
        title,
        description,
        pricing,
        price,
        online: true,
      })),
    ],
    applications: [
      application(
        'mere',
        'faiza',
        1800,
        'Je viens avec mes produits. Je peux aussi faire les vitres.',
        3,
      ),
      application('mere', 'anli', 1600, 'Je peux commencer plus tôt si besoin.', 9),
      application('mere', 'soilihi', 1400, 'Je suis libre toute la matinée.', 20),
      application('jardin', ME, 1500, 'Je suis libre toute la journée.', 12),
      application('cartons', ME, 1500, '', 4),
    ],
    bookings,
    messages,
    reviews,
    transactions,
    notifications: [
      {
        id: 'n1',
        mode: 'jobber',
        title: 'Ibrahim vous a choisi',
        body: "Ménage d'un logement T2, samedi à 14 h",
        target: { screen: 'booking', id: 't2' },
        createdAt: iso(-3 * HOUR),
        read: false,
      },
      {
        id: 'n2',
        mode: 'jobber',
        title: 'Ibrahim a payé',
        body: 'Vous pouvez maintenant discuter.',
        target: { screen: 'conversation', id: 't2' },
        createdAt: iso(-3 * HOUR),
        read: false,
      },
      {
        id: 'n3',
        mode: 'jobber',
        title: 'Nouvelle annonce à Koungou',
        body: 'Tondre un jardin, lundi à 8 h',
        target: { screen: 'listing', id: 'jardin' },
        createdAt: iso(-DAY),
        read: true,
      },
      {
        id: 'n4',
        mode: 'prestataire',
        title: 'Faïza a terminé',
        body: "Ménage d'une maison. Validez le travail.",
        target: { screen: 'validate', id: 'maison' },
        createdAt: iso(-2 * HOUR),
        read: false,
      },
      {
        id: 'n5',
        mode: 'prestataire',
        title: 'Message de Faïza',
        body: "« J'ai terminé, tout est rangé. »",
        target: { screen: 'conversation', id: 'maison' },
        createdAt: iso(-2 * HOUR),
        read: false,
      },
      {
        id: 'n6',
        mode: 'prestataire',
        title: '3 candidats pour votre annonce',
        body: 'Ménage chez ma mère',
        target: { screen: 'candidates', id: 'mere' },
        createdAt: iso(-3 * HOUR),
        read: false,
      },
    ],
    savedListings: ['armoire'],
    favorites: ['faiza', 'soilihi', 'anli'],
    lastRead: {
      'h-studio': iso(0),
      soeur: iso(0),
      'etagere-salon': iso(0),
    },
    events: [],
    activity: 'normal',
  };
}
