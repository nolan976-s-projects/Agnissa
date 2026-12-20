import { mayotteDate, mayotteParts } from '@/domain/format';
import type {
  CategoryId,
  Company,
  Experience,
  IdentityStatus,
  JobberProfile,
  PrestataireProfile,
  Rating,
  User,
} from '@/domain/types';

export const ME = 'nassim';

/** Société trouvée par la recherche SIRET simulée (numéro qui finit par 9). */
export const JACARANDA: Company = {
  siret: '12345678900019',
  legalName: 'Jacaranda Conseil',
  legalForm: 'Société à responsabilité limitée (SARL)',
  address: 'Rue du Commerce, Kawéni, 97600 Mamoudzou',
  activity: '70.22Z, conseil pour les affaires et la gestion',
};

interface PersonSeed {
  id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  commune: string;
  village?: string;
  /** Ancienneté en mois. */
  months: number;
  identity?: IdentityStatus;
  company?: Company;
  asPrestataire?: { bio: string; rating: Rating };
  asJobber?: Partial<JobberProfile> & {
    trade: string;
    categories: CategoryId[];
    hourlyRate: number;
    bio: string;
  };
}

const NO_RATING: Rating = { sum: 0, count: 0 };

const seeds: PersonSeed[] = [
  {
    id: ME,
    firstName: 'Nassim',
    lastName: 'Attoumani',
    avatar: 'nassim',
    commune: 'Mamoudzou',
    village: 'Cavani',
    months: 11,
    asPrestataire: {
      bio: "Je cherche de l'aide pour mon jardin et pour la maison de ma mère, à Sada.",
      rating: { sum: 42, count: 9 },
    },
    asJobber: {
      portrait: 'nassim-large',
      trade: 'Ménage',
      categories: ['cleaning'],
      hourlyRate: 1500,
      bio: 'Je fais le ménage chez des particuliers depuis 2023. Je suis ponctuel et je peux apporter mon matériel.',
      commitments: [
        'Ponctuel, je préviens en cas de retard',
        'Je montre le travail fini avant de partir',
        'Je respecte les consignes de la maison',
      ],
      equipment: ['Aspirateur', 'Nettoyeur vapeur', 'Produits ménagers', 'Voiture'],
      skills: ['Ménage', 'Vitres', 'Repassage'],
      qualities: ['Ponctuel', 'Soigneux'],
      languages: ['Français', 'Shimaoré'],
      experiences: [
        {
          title: 'Ménage chez des particuliers',
          detail: 'Cavani, depuis 2023',
          photo: 'living-room',
        },
        { title: "Ménage d'un studio", detail: 'Kawéni', photo: 'bathroom' },
        { title: 'Ménage après travaux', detail: 'Passamaïnty' },
      ],
      availability: 'Du lundi au samedi',
      completedJobs: 23,
      rating: { sum: 110, count: 23 },
    },
  },
  {
    id: 'echati',
    firstName: 'Echati',
    lastName: 'Madi',
    avatar: 'echati',
    commune: 'Mamoudzou',
    village: 'Cavani',
    months: 9,
    asPrestataire: {
      bio: "J'habite Cavani avec mes deux enfants. Je demande de l'aide pour le ménage et le jardin.",
      rating: { sum: 42, count: 9 },
    },
  },
  {
    id: 'daoud',
    firstName: 'Daoud',
    lastName: 'Saïd',
    commune: 'Koungou',
    village: 'Trévani',
    months: 7,
    asPrestataire: {
      bio: "Je cherche surtout de l'aide pour entretenir mon jardin.",
      rating: { sum: 23, count: 5 },
    },
  },
  {
    id: 'jacaranda',
    firstName: 'Salim',
    lastName: 'Bamana',
    avatar: 'jacaranda',
    commune: 'Mamoudzou',
    village: 'Kawéni',
    months: 3,
    company: JACARANDA,
    asPrestataire: {
      bio: 'Cabinet de conseil installé à Kawéni. Nous cherchons des jobbers réguliers pour nos bureaux.',
      rating: NO_RATING,
    },
  },
  {
    id: 'zaina',
    firstName: 'Zaïna',
    lastName: 'Abdallah',
    avatar: 'zaina',
    commune: 'Tsingoni',
    village: 'Combani',
    months: 4,
    asPrestataire: {
      bio: "Je déménage à Combani et j'ai besoin de bras pour les cartons.",
      rating: { sum: 14, count: 3 },
    },
  },
  {
    id: 'ibrahim',
    firstName: 'Ibrahim',
    lastName: 'Oili',
    commune: 'Dzaoudzi',
    village: 'Labattoir',
    months: 6,
    asPrestataire: {
      bio: 'Je demande de petits travaux dans mon logement de Labattoir.',
      rating: { sum: 9, count: 2 },
    },
  },
  {
    id: 'moina',
    firstName: 'Moina',
    lastName: 'Soulé',
    commune: 'Sada',
    village: 'Mangajou',
    months: 0,
    asPrestataire: {
      bio: "Je prépare le mariage de ma cousine et je cherche quelqu'un pour me coiffer.",
      rating: NO_RATING,
    },
  },
  {
    id: 'faiza',
    firstName: 'Faïza',
    lastName: 'Youssouf',
    avatar: 'faiza',
    commune: 'Koungou',
    months: 11,
    asJobber: {
      portrait: 'faiza-large',
      trade: 'Ménage et coiffure',
      categories: ['cleaning', 'hair'],
      hourlyRate: 1800,
      bio: 'Ménage en semaine, coiffure le week-end. Je me déplace dans le nord et à Mamoudzou.',
      pro: 'approved',
      commitments: ['Je réponds dans la journée', 'Matériel propre à chaque visite'],
      equipment: ['Matériel de coiffure', 'Produits ménagers'],
      skills: ['Tresses', 'Vanilles', 'Ménage complet'],
      languages: ['Français', 'Shimaoré', 'Kibushi'],
      experiences: [
        { title: 'Coiffure de mariage', detail: 'Sada', photo: 'braids' },
        { title: 'Ménage de maisons', detail: 'Koungou, depuis 2022' },
      ],
      availability: 'Jeudi et samedi',
      completedJobs: 46,
      rating: { sum: 201, count: 41 },
    },
  },
  {
    id: 'anli',
    firstName: 'Anli',
    lastName: 'Houmadi',
    avatar: 'anli',
    commune: 'Sada',
    months: 0,
    identity: 'unverified',
    asJobber: {
      portrait: 'anli-large',
      trade: 'Ménage et petits travaux',
      categories: ['cleaning', 'handywork'],
      hourlyRate: 1600,
      bio: 'Je débute sur Agnissa. Je fais le ménage et je monte des meubles.',
      equipment: ['Perceuse', 'Caisse à outils'],
      skills: ['Montage de meubles', 'Peinture'],
      languages: ['Français', 'Shimaoré'],
      availability: 'Vendredi',
    },
  },
  {
    id: 'soilihi',
    firstName: 'Soilihi',
    lastName: 'Combo',
    avatar: 'soilihi',
    commune: 'Dzaoudzi',
    months: 1,
    asJobber: {
      portrait: 'soilihi-large',
      trade: 'Ménage et jardinage',
      categories: ['garden', 'cleaning'],
      hourlyRate: 1400,
      bio: "J'entretiens des jardins et des maisons en Petite-Terre.",
      commitments: ["J'emporte les déchets verts"],
      equipment: ['Tondeuse', 'Taille-haie'],
      skills: ['Tonte', 'Taille', 'Ménage'],
      languages: ['Français', 'Shimaoré'],
      experiences: [
        { title: 'Entretien de jardins', detail: 'Petite-Terre, depuis 2024', photo: 'garden' },
      ],
      availability: 'Lundi matin',
      completedJobs: 1,
    },
  },
  {
    id: 'ansoir',
    firstName: 'Ansoir',
    lastName: 'Mroivili',
    commune: 'Mamoudzou',
    village: 'Mtsapéré',
    months: 10,
    asJobber: {
      trade: 'Petits travaux',
      categories: ['handywork', 'moving'],
      hourlyRate: 1700,
      bio: 'Je monte, je fixe et je répare. Je viens avec mes outils.',
      commitments: ['Je protège le sol avant de percer'],
      equipment: ['Perceuse', 'Échelle', 'Camionnette'],
      skills: ['Montage de meubles', 'Étagères', 'Petite plomberie'],
      languages: ['Français', 'Shimaoré'],
      experiences: [{ title: 'Montage de cuisines', detail: 'Mamoudzou', photo: 'wardrobe' }],
      availability: 'Mardi et mercredi',
      completedJobs: 20,
      rating: { sum: 85, count: 18 },
    },
  },
  {
    id: 'rahma',
    firstName: 'Rahma',
    lastName: 'Boinali',
    commune: 'Sada',
    village: 'Sada',
    months: 8,
    asJobber: {
      trade: 'Coiffure',
      categories: ['hair'],
      hourlyRate: 2000,
      bio: 'Tresses, nattes et vanilles à domicile, pour les petites et les grandes.',
      commitments: ['Je prends le temps de choisir le modèle avec vous'],
      equipment: ['Matériel de coiffure', 'Mèches sur demande'],
      skills: ['Tresses', 'Nattes collées', 'Vanilles'],
      languages: ['Français', 'Shimaoré', 'Kibushi'],
      experiences: [{ title: 'Coiffure à domicile', detail: 'Sada et Chiconi', photo: 'braids' }],
      availability: 'Le week-end',
      completedJobs: 31,
      rating: { sum: 132, count: 27 },
    },
  },
  {
    id: 'toiha',
    firstName: 'Toiha',
    lastName: 'Maoré',
    commune: 'Dembéni',
    village: 'Iloni',
    months: 11,
    asJobber: {
      trade: 'Jardinage',
      categories: ['garden'],
      hourlyRate: 1900,
      bio: 'Entretien de terrains et de haies, avec débroussailleuse et remorque.',
      pro: 'approved',
      commitments: ['Je passe voir le terrain sur la carte avant de venir'],
      equipment: ['Débroussailleuse', 'Remorque', 'Tronçonneuse'],
      skills: ['Débroussaillage', 'Taille', 'Tonte'],
      languages: ['Français', 'Shimaoré'],
      experiences: [{ title: 'Entretien de terrains', detail: 'Iloni', photo: 'garden' }],
      availability: 'Du lundi au jeudi',
      completedJobs: 38,
      rating: { sum: 152, count: 33 },
    },
  },
  {
    id: 'bacar',
    firstName: 'Bacar',
    lastName: 'Djoumoi',
    commune: 'Bandrélé',
    months: 2,
    identity: 'pending',
    asJobber: {
      trade: 'Déménagement',
      categories: ['moving'],
      hourlyRate: 1500,
      bio: 'Je porte les cartons et les meubles, avec un ami si besoin.',
      equipment: ['Diable', 'Sangles'],
      skills: ['Cartons', 'Meubles lourds'],
      languages: ['Français', 'Shimaoré'],
      availability: 'Samedi',
    },
  },
  {
    id: 'salima',
    firstName: 'Salima',
    lastName: 'Ahamada',
    commune: 'Tsingoni',
    village: 'Combani',
    months: 5,
    asJobber: {
      trade: 'Ménage et repassage',
      categories: ['cleaning'],
      hourlyRate: 1500,
      bio: 'Ménage régulier et repassage, dans le centre de l’île.',
      commitments: ['Je garde les mêmes horaires chaque semaine'],
      equipment: ['Produits ménagers', 'Fer et centrale vapeur'],
      skills: ['Ménage', 'Repassage', 'Vitres'],
      languages: ['Français', 'Shimaoré'],
      experiences: [{ title: 'Ménage de bureaux', detail: 'Combani', photo: 'offices' }],
      availability: 'Lundi, mardi et jeudi',
      completedJobs: 14,
      rating: { sum: 58, count: 12 },
    },
  },
];

export function seedPeople(now: Date) {
  const { year, month } = mayotteParts(now);
  const users: User[] = [];
  const jobbers: JobberProfile[] = [];
  const prestataires: PrestataireProfile[] = [];
  for (const seed of seeds) {
    users.push({
      id: seed.id,
      firstName: seed.firstName,
      lastName: seed.lastName,
      avatar: seed.avatar ?? null,
      place: { commune: seed.commune, village: seed.village ?? seed.commune },
      memberSince: mayotteDate(year, month - seed.months, 1, 9).toISOString(),
      identity: seed.identity ?? 'verified',
      ...(seed.company && { company: seed.company }),
    });
    if (seed.asPrestataire) prestataires.push({ userId: seed.id, ...seed.asPrestataire });
    if (seed.asJobber) {
      jobbers.push({
        userId: seed.id,
        portrait: null,
        pro: 'none',
        commitments: [],
        equipment: [],
        skills: [],
        qualities: [],
        languages: [],
        trainings: [],
        certifications: [],
        experiences: [] as Experience[],
        availability: '',
        completedJobs: 0,
        rating: NO_RATING,
        ...seed.asJobber,
      });
    }
  }
  return { users, jobbers, prestataires };
}
