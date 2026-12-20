/** Montant en centimes, toujours entier. */
export type Cents = number;
/** Date ISO 8601 en UTC. L'affichage se fait en heure de Mayotte. */
export type IsoDate = string;
export type Id = string;
/** Clé d'une image de démo, ou adresse d'un fichier choisi sur le téléphone. */
export type ImageRef = string;

export type Mode = 'jobber' | 'prestataire';
export type IdentityStatus = 'unverified' | 'pending' | 'verified' | 'retake';
export type ProStatus = 'none' | 'pending' | 'approved' | 'retake';
export type CategoryId = 'cleaning' | 'garden' | 'hair' | 'handywork' | 'moving' | 'other';

export interface Place {
  commune: string;
  village: string;
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

/** Lieu exact : visible par le jobber seulement après le paiement. */
export interface ExactPlace {
  point: GeoPoint;
  landmarks: string;
}

export interface Company {
  siret: string;
  legalName: string;
  legalForm: string;
  address: string;
  activity: string;
}

/** Utilisateur : la même personne dans les deux modes. */
export interface User {
  id: Id;
  firstName: string;
  lastName: string;
  avatar: ImageRef | null;
  place: Place;
  memberSince: IsoDate;
  identity: IdentityStatus;
  /** Présent si le compte est une entreprise. Elle est alors toujours prestataire. */
  company?: Company;
}

/** Somme des notes et nombre d'avis : la moyenne se calcule, elle ne se stocke pas. */
export interface Rating {
  sum: number;
  count: number;
}

export interface Experience {
  title: string;
  detail: string;
  photo?: ImageRef;
}

export type ProfileSection =
  | 'commitments'
  | 'equipment'
  | 'skills'
  | 'qualities'
  | 'languages'
  | 'trainings'
  | 'certifications';

/** ProfilJobber */
export interface JobberProfile extends Record<ProfileSection, string[]> {
  userId: Id;
  portrait: ImageRef | null;
  trade: string;
  categories: CategoryId[];
  hourlyRate: Cents;
  bio: string;
  pro: ProStatus;
  experiences: Experience[];
  availability: string;
  completedJobs: number;
  rating: Rating;
}

/** ProfilPrestataire */
export interface PrestataireProfile {
  userId: Id;
  bio: string;
  rating: Rating;
}

export type Pricing = { kind: 'hourly'; hours: number } | { kind: 'fixed' };

export interface Answer {
  name: string;
  values: string[];
}

/** Annonce : un besoin publié par un prestataire. */
export interface Listing {
  id: Id;
  authorId: Id;
  category: CategoryId;
  title: string;
  details: string;
  photos: ImageRef[];
  answers: Answer[];
  startsAt: IsoDate;
  pricing: Pricing;
  place: Place;
  exact: ExactPlace;
  status: 'published' | 'booked' | 'closed';
  createdAt: IsoDate;
  /** Jobber à qui le job a été proposé directement depuis son profil. */
  invitedJobberId?: Id;
}

/** Service : une annonce de service publiée par un jobber. */
export interface Service {
  id: Id;
  jobberId: Id;
  categories: CategoryId[];
  title: string;
  description: string;
  pricing: Pricing['kind'];
  price: Cents;
  online: boolean;
}

/** Candidature : la réponse d'un jobber à une annonce. */
export interface Application {
  id: Id;
  listingId: Id;
  jobberId: Id;
  /** Taux horaire ou forfait, selon le mode de prix de l'annonce. */
  price: Cents;
  message: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: IsoDate;
}

export type BookingStatus = 'paid' | 'done' | 'disputed' | 'validated' | 'released' | 'cancelled';

export interface Dispute {
  reason: string;
  details: string;
}

/** Prestation : un travail payé. */
export interface Booking {
  id: Id;
  listingId: Id;
  jobberId: Id;
  prestataireId: Id;
  /** Prix du jobber (P), avant les frais. */
  price: Cents;
  status: BookingStatus;
  paidAt: IsoDate;
  doneAt?: IsoDate;
  releasedAt?: IsoDate;
  dispute?: Dispute;
}

/** Message d'une conversation. Une conversation correspond à une prestation. */
export interface Message {
  id: Id;
  bookingId: Id;
  kind: 'text' | 'voice' | 'system';
  /** Absent pour un message système. */
  senderId?: Id;
  text: string;
  voice?: { uri: string | null; seconds: number };
  createdAt: IsoDate;
}

/** Avis, dans les deux sens. */
export interface Review {
  id: Id;
  bookingId?: Id;
  authorId: Id;
  subjectId: Id;
  /** Rôle de la personne notée. */
  subjectMode: Mode;
  rating: number;
  comment: string;
  createdAt: IsoDate;
}

/** Mouvement du portefeuille. Positif pour un gain net, négatif pour un retrait. */
export interface Transaction {
  id: Id;
  userId: Id;
  kind: 'earning' | 'withdrawal';
  label: string;
  amount: Cents;
  bookingId?: Id;
  createdAt: IsoDate;
}

export type NotificationTarget =
  | {
      screen: 'candidates' | 'validate' | 'conversation' | 'booking' | 'listing' | 'review';
      id: Id;
    }
  | { screen: 'wallet' | 'profile' };

export interface AppNotification {
  id: Id;
  mode: Mode;
  title: string;
  body: string;
  photo?: ImageRef;
  target: NotificationTarget;
  createdAt: IsoDate;
  read: boolean;
}
