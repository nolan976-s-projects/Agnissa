import { jobPrice, netForJobber, totalToPay } from '@/domain/fees';
import { createSeed } from '@/mocks/seed';

import { services } from '..';
import { runDue } from '../mock/simulation';
import { db, demoStore, network, update } from '../mock/store';

const later = (hours: number) => new Date(Date.now() + hours * 3_600_000);

beforeEach(() => {
  network.min = network.max = 0;
  demoStore.setState({ db: createSeed() });
});

describe('jeu de démonstration', () => {
  it('a assez de contenu pour chaque parcours', async () => {
    const feed = await services.listings.search({});
    expect(feed.length).toBeGreaterThanOrEqual(12);
    expect(new Set(feed.map((l) => l.place.commune)).size).toBeGreaterThanOrEqual(6);
    expect(new Set(feed.map((l) => l.category)).size).toBeGreaterThanOrEqual(5);
    const jobbers = await services.jobbers.search({});
    expect(jobbers).toHaveLength(8);
    const statuses = new Set((await services.bookings.list('prestataire')).map((b) => b.status));
    expect([...statuses].sort()).toEqual(['disputed', 'done', 'paid', 'released']);
  });

  it('a des montants identiques d’un écran à l’autre', async () => {
    const wallet = await services.wallet.get();
    expect(wallet.available).toBe(11100);
    expect(wallet.pending).toBe(4275);
    const past = (await services.bookings.list('jobber')).filter((b) => b.status === 'released');
    const earned = past.reduce((sum, b) => sum + netForJobber(b.price), 0);
    expect(wallet.activity.earned12m).toBe(earned);
    const { jobber } = await services.profile.account();
    expect(past).toHaveLength(jobber.completedJobs);
  });

  it('ne laisse jamais le portefeuille passer sous zéro', () => {
    let balance = 0;
    for (const t of [...db().transactions].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      balance += t.amount;
      expect(balance).toBeGreaterThanOrEqual(0);
    }
  });

  it('reste cohérent quel que soit le jour de lancement', () => {
    for (let day = 0; day < 8; day++) {
      const now = new Date(Date.UTC(2026, 11, 20 + day, 20));
      const seed = createSeed(now);
      for (const b of seed.bookings.filter((x) => x.status === 'paid')) {
        const listing = seed.listings.find((l) => l.id === b.listingId)!;
        expect(Date.parse(listing.startsAt)).toBeGreaterThan(now.getTime());
      }
    }
  });

  it('ne montre ni le lieu exact avant le paiement, ni mes propres annonces', async () => {
    const feed = await services.listings.search({});
    expect(feed.every((l) => !('exact' in l))).toBe(true);
    expect(feed.every((l) => l.authorId !== 'nassim')).toBe(true);
    expect(await services.listings.get('mere')).not.toHaveProperty('exact');
  });
});

describe('parcours prestataire', () => {
  it('publier, recevoir des candidats, payer, valider, noter', async () => {
    const id = await services.listings.publish({
      category: 'cleaning',
      title: 'Ménage du garage',
      details: '',
      photos: [],
      answers: [],
      startsAt: later(72).toISOString(),
      pricing: { kind: 'hourly', hours: 3 },
      place: { commune: 'Sada', village: 'Mangajou' },
      exact: { point: { latitude: -12.85, longitude: 45.1 }, landmarks: 'Portail bleu' },
    });
    runDue(later(0.1));
    const candidates = await services.applications.forListing(id);
    expect(candidates).toHaveLength(3);

    const unverified = candidates.find((c) => c.jobber.identity !== 'verified')!;
    await expect(services.bookings.pay(unverified.id)).rejects.toThrow('vérifiée');

    const chosen = candidates.find((c) => c.jobberId === 'faiza')!;
    expect(totalToPay(jobPrice(chosen.listing.pricing, chosen.price))).toBe(5940);
    const bookingId = await services.bookings.pay(chosen.id);
    await expect(services.bookings.pay(chosen.id)).rejects.toThrow('déjà payée');

    await services.messages.sendText(bookingId, 'Je serai sur place');
    runDue(later(0.1));
    expect((await services.bookings.get(bookingId)).status).toBe('done');

    await expect(services.bookings.review(bookingId, { rating: 5, comment: '' })).rejects.toThrow(
      'après la validation',
    );
    await services.bookings.validate(bookingId);
    await services.bookings.review(bookingId, { rating: 5, comment: 'Merci' });
    const person = await services.jobbers.person('faiza');
    expect(person.rating.count).toBe(42);
    expect(person.reviews[0].comment).toBe('Merci');
  });

  it('un problème signalé garde l’argent et arrête la validation automatique', async () => {
    await services.bookings.dispute('maison', { reason: 'Autre problème', details: '' });
    runDue(later(100));
    expect((await services.bookings.get('maison')).status).toBe('disputed');
  });

  it('valide tout seul après 48 h', async () => {
    runDue(later(47));
    expect((await services.bookings.get('maison')).status).toBe('released');
  });

  it("annule gratuitement jusqu'à 24 h avant, pas après", async () => {
    await services.bookings.cancel('pelouse');
    expect((await services.bookings.get('pelouse')).status).toBe('cancelled');
    update((d) => {
      d.listings.find((l) => l.id === 'soeur')!.startsAt = later(5).toISOString();
    });
    await expect(services.bookings.cancel('soeur')).rejects.toThrow('plus possible');
  });
});

describe('parcours jobber', () => {
  it('candidater, être choisi, terminer, être payé, retirer', async () => {
    await services.applications.apply({
      listingId: 'appartement',
      price: 1500,
      message: 'Bonjour',
    });
    await expect(
      services.applications.apply({ listingId: 'appartement', price: 1500, message: '' }),
    ).rejects.toThrow('déjà candidaté');
    runDue(later(0.1));
    const booking = (await services.bookings.list('jobber')).find(
      (b) => b.listingId === 'appartement',
    )!;
    expect(booking.status).toBe('paid');
    expect(booking.listing.exact.landmarks).not.toBe('');

    await services.bookings.markDone(booking.id);
    runDue(later(0.1));
    expect((await services.wallet.get()).available).toBe(11100 + 4275);

    await services.wallet.withdraw(15375);
    expect((await services.wallet.get()).available).toBe(0);
    await expect(services.wallet.withdraw(1)).rejects.toThrow();
  });

  it("n'est pas choisi tant que l'identité n'est pas vérifiée", async () => {
    services.demo.setIdentity('unverified');
    await services.applications.apply({ listingId: 'appartement', price: 1500, message: '' });
    runDue(later(0.1));
    expect((await services.applications.mine()).some((a) => a.listingId === 'appartement')).toBe(
      true,
    );
    await expect(services.wallet.withdraw(1000)).rejects.toThrow('identité');
  });

  it('bloque candidatures et services au plafond, sauf pour un pro', async () => {
    services.demo.setActivity('reached');
    const apply = () =>
      services.applications.apply({ listingId: 'vitres', price: 1500, message: '' });
    await expect(apply()).rejects.toThrow('Plafond');
    await expect(
      services.offers.save({
        categories: ['cleaning'],
        title: 'Vitres',
        description: '',
        pricing: 'hourly',
        price: 1500,
      }),
    ).rejects.toThrow('Plafond');
    services.demo.setPro('approved');
    await apply();
  });

  it('refuse le mode jobber à une entreprise', async () => {
    const { company } = await services.auth.lookupCompany('123 456 789 00019');
    await services.auth.signUp({
      firstName: 'Salim',
      lastName: 'Bamana',
      commune: 'Mamoudzou',
      phone: '0639000000',
      email: 'contact@exemple.fr',
      company,
    });
    await expect(
      services.applications.apply({ listingId: 'vitres', price: 1500, message: '' }),
    ).rejects.toThrow('entreprise');
  });
});
