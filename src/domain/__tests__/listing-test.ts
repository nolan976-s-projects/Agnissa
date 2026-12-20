import { sortApplications } from '../candidates';
import { dashboardOf } from '../dashboard';
import { draftStart, emptyDraft, missingIn, toListingDraft, type Draft } from '../draft';

describe('annonce en cours d’écriture', () => {
  const now = new Date('2026-12-20T06:00:00Z');
  const complete: Draft = {
    ...emptyDraft,
    category: 'cleaning',
    title: ' Ménage ',
    day: '2026-12-26',
    commune: 'Sada',
    village: 'Mangajou',
    point: { latitude: -12.85, longitude: 45.1 },
    answers: { Matériel: ['Sur place'], Logement: ['T3'] },
  };

  it('convertit l’heure de Mayotte (UTC+3)', () => {
    expect(draftStart(complete)?.toISOString()).toBe('2026-12-26T06:00:00.000Z');
  });

  it('dit ce qui manque', () => {
    expect(missingIn(3, emptyDraft, now)).toBe('Choisissez un jour');
    expect(missingIn(3, { ...complete, day: '2026-12-20', hours: 8 }, now)).toBe(
      'Choisissez une heure à venir',
    );
    expect(missingIn(4, { ...complete, point: null }, now)).toBe('Placez le point');
    expect([1, 2, 3, 4, 5].map((step) => missingIn(step, complete, now))).toEqual(
      Array(5).fill(null),
    );
  });

  it('ne publie pas une annonce incomplète et range les réponses', () => {
    expect(toListingDraft(emptyDraft)).toBeNull();
    const draft = toListingDraft(complete, 'faiza');
    expect(draft?.title).toBe('Ménage');
    expect(draft?.invitedJobberId).toBe('faiza');
    expect(draft?.answers.map((a) => a.name)).toEqual(['Logement', 'Matériel']);
  });
});

describe('tri des candidats', () => {
  const make = (id: string, price: number, sum: number, count: number, createdAt: string) => ({
    id,
    price,
    createdAt,
    listing: { pricing: { kind: 'hourly' as const, hours: 3 } },
    jobber: { rating: { sum, count } },
  });
  const list = [
    make('a', 1800, 49, 10, '2026-12-18'),
    make('b', 1400, 0, 0, '2026-12-20'),
    make('c', 1600, 15, 3, '2026-12-19'),
  ];
  const ids = (sort: Parameters<typeof sortApplications>[1]) =>
    sortApplications(list, sort).map((a) => a.id);

  it('classe par note, prix ou date', () => {
    expect(ids('rating')).toEqual(['c', 'a', 'b']);
    expect(ids('price')).toEqual(['b', 'c', 'a']);
    expect(ids('recent')).toEqual(['b', 'c', 'a']);
  });
});

it('range les prestations de l’accueil', () => {
  const booking = (status: 'paid' | 'done' | 'released', startsAt: string) => ({
    status,
    listing: { startsAt },
    myReview: null,
  });
  const board = dashboardOf([
    booking('paid', '2026-12-26'),
    booking('done', '2026-12-18'),
    booking('paid', '2026-12-22'),
    booking('released', '2026-12-02'),
  ]);
  expect(board.toValidate).toHaveLength(1);
  expect(board.toReview).toHaveLength(1);
  expect(board.upcoming.map((b) => b.listing.startsAt)).toEqual(['2026-12-22', '2026-12-26']);
});
