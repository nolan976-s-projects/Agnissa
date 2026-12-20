import type { Activity, LimitState } from '@/domain/limits';
import type {
  Answer,
  Application,
  AppNotification,
  Booking,
  CategoryId,
  Cents,
  Company,
  Dispute,
  ExactPlace,
  Id,
  IdentityStatus,
  ImageRef,
  JobberProfile,
  Listing,
  Message,
  Mode,
  Place,
  PrestataireProfile,
  Pricing,
  ProStatus,
  Rating,
  Review,
  Service,
  Transaction,
  User,
} from '@/domain/types';

/** Ce qu'on montre d'une personne dans une liste. Le nom de famille n'est jamais public. */
export interface PersonSummary {
  id: Id;
  name: string;
  avatar: ImageRef | null;
  place: Place;
  rating: Rating;
  identity: IdentityStatus;
  isPro: boolean;
  isCompany: boolean;
}

export interface JobberSummary extends PersonSummary {
  portrait: ImageRef | null;
  trade: string;
  categories: CategoryId[];
  hourlyRate: Cents;
  availability: string;
  completedJobs: number;
  favorite: boolean;
}

/** Annonce telle qu'un jobber la voit : le lieu exact n'y est jamais. */
export interface ListingView extends Omit<Listing, 'exact'> {
  author: PersonSummary;
  saved: boolean;
  applied: boolean;
  distanceKm: number;
}

export interface ReviewView extends Review {
  author: Pick<PersonSummary, 'id' | 'name' | 'avatar'>;
}

export interface PersonView extends PersonSummary {
  memberSince: string;
  jobber: JobberProfile | null;
  /** Jobber favori, ou prestataire suivi. */
  favorite: boolean;
  prestataire: PrestataireProfile | null;
  services: Service[];
  listings: ListingView[];
  reviews: ReviewView[];
  /** Conversation ouverte avec cette personne. `null` tant qu'aucun paiement n'a eu lieu. */
  conversationId: Id | null;
}

export interface ApplicationView extends Application {
  listing: ListingView;
  jobber: JobberSummary;
}

/** Prestation vue par l'utilisateur connecté. Elle est payée, donc le lieu exact est visible. */
export interface BookingView extends Booking {
  listing: Listing;
  jobber: PersonSummary;
  prestataire: PersonSummary;
  /** L'autre personne. */
  other: PersonSummary;
  /** Mon rôle dans cette prestation. */
  role: Mode;
  myReview: Review | null;
}

export interface MyListingView {
  listing: Listing;
  applicants: Pick<PersonSummary, 'id' | 'name' | 'avatar'>[];
  booking: BookingView | null;
}

export interface ConversationView {
  booking: BookingView;
  last: Message;
  unread: boolean;
}

export interface WalletView {
  available: Cents;
  pending: Cents;
  pendingBookings: BookingView[];
  transactions: Transaction[];
  activity: Activity;
  limit: LimitState;
  pro: ProStatus;
  identity: IdentityStatus;
  /** Quatre derniers caractères de l'IBAN. */
  ibanEnd: string;
}

export interface AccountView {
  user: User;
  jobber: JobberProfile;
  prestataire: PrestataireProfile;
  phone: string;
  email: string;
}

export interface ListingDraft {
  category: CategoryId;
  title: string;
  details: string;
  photos: ImageRef[];
  answers: Answer[];
  startsAt: string;
  pricing: Pricing;
  place: Place;
  exact: ExactPlace;
  invitedJobberId?: Id;
}

export interface SignUpData {
  firstName: string;
  lastName: string;
  commune: string;
  phone: string;
  email: string;
  /** Présent quand un prestataire s'inscrit comme entreprise. */
  company?: Company;
}

export interface ProApplication {
  siret: string;
  iban: string;
  registrationUri: string;
  insuranceUri?: string;
}

export type SignInMethod = 'google' | 'apple' | 'facebook' | 'email';
export type ListingRow = 'near' | 'field' | 'other' | 'saved';

export interface ListingFilter {
  row?: ListingRow;
  query?: string;
}

export interface JobberFilter {
  query?: string;
  category?: CategoryId;
  commune?: string;
  verifiedOnly?: boolean;
  favoritesOnly?: boolean;
}

export interface AuthService {
  /** `known` : un compte existe déjà, l'inscription est inutile. */
  signIn(method: SignInMethod): Promise<{ known: boolean }>;
  signUp(data: SignUpData): Promise<void>;
  deleteAccount(): Promise<void>;
  lookupCompany(siret: string): Promise<{ company: Company; isSoleTrader: boolean }>;
}

export interface ListingService {
  search(filter: ListingFilter): Promise<ListingView[]>;
  get(id: Id): Promise<ListingView>;
  mine(): Promise<MyListingView[]>;
  getMine(id: Id): Promise<MyListingView>;
  publish(draft: ListingDraft): Promise<Id>;
  setSaved(id: Id, saved: boolean): Promise<void>;
}

export interface JobberService {
  search(filter: JobberFilter): Promise<JobberSummary[]>;
  /** Jobbers avec qui une prestation est terminée. */
  worked(): Promise<JobberSummary[]>;
  person(id: Id): Promise<PersonView>;
  setFavorite(id: Id, favorite: boolean): Promise<void>;
}

export interface ApplicationService {
  apply(data: { listingId: Id; price: Cents; message: string }): Promise<void>;
  /** Mes candidatures en attente. */
  mine(): Promise<ApplicationView[]>;
  forListing(listingId: Id): Promise<ApplicationView[]>;
  get(id: Id): Promise<ApplicationView>;
}

export interface BookingService {
  list(role: Mode): Promise<BookingView[]>;
  get(id: Id): Promise<BookingView>;
  /** Choisit un candidat et paie. L'argent est gardé. Renvoie la prestation. */
  pay(applicationId: Id): Promise<Id>;
  markDone(id: Id): Promise<void>;
  validate(id: Id): Promise<void>;
  dispute(id: Id, dispute: Dispute): Promise<void>;
  cancel(id: Id): Promise<void>;
  review(id: Id, review: { rating: number; comment: string }): Promise<void>;
}

export interface MessageService {
  conversations(role: Mode): Promise<ConversationView[]>;
  list(bookingId: Id): Promise<Message[]>;
  sendText(bookingId: Id, text: string): Promise<void>;
  sendVoice(bookingId: Id, voice: { uri: string | null; seconds: number }): Promise<void>;
  markRead(bookingId: Id): Promise<void>;
}

export interface OfferService {
  mine(): Promise<Service[]>;
  save(offer: Omit<Service, 'id' | 'jobberId' | 'online'> & { id?: Id }): Promise<void>;
  setOnline(id: Id, online: boolean): Promise<void>;
}

export interface WalletService {
  get(): Promise<WalletView>;
  withdraw(amount: Cents): Promise<void>;
}

export interface ProfileService {
  account(): Promise<AccountView>;
  /** Avis reçus dans un mode. */
  reviews(mode: Mode): Promise<ReviewView[]>;
  updateUser(patch: Partial<Pick<User, 'avatar'>>): Promise<void>;
  updateJobber(patch: Partial<JobberProfile>): Promise<void>;
  updatePrestataire(patch: Partial<Pick<PrestataireProfile, 'bio'>>): Promise<void>;
  submitIdentity(photos: ImageRef[]): Promise<void>;
  submitPro(application: ProApplication): Promise<void>;
}

export interface NotificationService {
  list(mode: Mode): Promise<AppNotification[]>;
  markAllRead(mode: Mode): Promise<void>;
}

/** Réservé à la démo : à retirer avec les données fictives. */
export interface DemoService {
  reset(): Promise<void>;
  setActivity(activity: 'normal' | 'warning' | 'reached'): void;
  setIdentity(identity: IdentityStatus): void;
  setPro(pro: ProStatus): void;
}

export interface Services {
  auth: AuthService;
  listings: ListingService;
  jobbers: JobberService;
  applications: ApplicationService;
  bookings: BookingService;
  messages: MessageService;
  offers: OfferService;
  wallet: WalletService;
  profile: ProfileService;
  notifications: NotificationService;
  demo: DemoService;
  /** Prévient à chaque changement de données, comme le ferait le temps réel de Supabase. */
  subscribe(listener: () => void): () => void;
  /** Se résout quand les données locales sont prêtes. */
  ready(): Promise<void>;
}

/** Erreur dont le message peut être montré tel quel. */
export class ServiceError extends Error {}
