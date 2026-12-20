import {
  autoValidationAt,
  canBeChosen,
  canBeJobber,
  canCancelForFree,
  canTransition,
  freeCancellationUntil,
  isMoneyHeld,
  transition,
  validationTimeLeft,
} from '../booking';
import { COMMUNE_NAMES, COMMUNES, communeDistanceKm, searchCommunes } from '../communes';
import { jobberFee, jobPrice, netForJobber, prestataireFee, totalToPay } from '../fees';
import {
  dayKey,
  formatAgo,
  formatDay,
  formatMoney,
  formatPhone,
  formatPrice,
  formatRating,
  formatSiret,
  formatSlot,
  formatTimeLeft,
  formatWhen,
  mayotteDate,
  ofName,
  tidy,
} from '../format';
import { CONTACT_BAN, LEGAL_WARNING_BODY } from '../legal';
import {
  canApplyOrPublish,
  limitRatio,
  limitState,
  PARTICULIER_MAX_12M_CENTS,
  PARTICULIER_MAX_JOBS_PER_MONTH,
} from '../limits';
import type { Booking } from '../types';
import { isAdultBirthDate, isIban, isPhone, signUpSchema } from '../validation';

const plain = (text: string) => text.replace(/\u00a0/g, ' ');

const booking: Booking = {
  id: 'b1',
  listingId: 'l1',
  jobberId: 'j1',
  prestataireId: 'p1',
  price: 4500,
  status: 'paid',
  paidAt: '2026-12-01T08:00:00.000Z',
};

describe('frais', () => {
  it("suit l'exemple des règles métier : 3 h à 15 €/h", () => {
    const price = jobPrice({ kind: 'hourly', hours: 3 }, 1500);
    expect(price).toBe(4500);
    expect(totalToPay(price)).toBe(4950);
    expect(netForJobber(price)).toBe(4275);
  });

  it('garde le prix au forfait tel quel', () => {
    expect(jobPrice({ kind: 'fixed' }, 4500)).toBe(4500);
  });

  it('arrondit chaque frais au centime le plus proche', () => {
    expect(prestataireFee(1234)).toBe(123);
    expect(prestataireFee(1235)).toBe(124);
    expect(jobberFee(1010)).toBe(51);
    expect(jobberFee(1009)).toBe(50);
  });

  it('ne perd aucun centime', () => {
    for (let price = 0; price < 3000; price += 7) {
      expect(totalToPay(price)).toBe(
        netForJobber(price) + prestataireFee(price) + jobberFee(price),
      );
    }
  });
});

describe('plafonds du particulier', () => {
  const at = (ratio: number) => ({
    earned12m: PARTICULIER_MAX_12M_CENTS * ratio,
    jobsThisMonth: 0,
  });

  it('alerte à 80 % et bloque à 100 %', () => {
    expect(limitState(at(0.79), 'none')).toBe('ok');
    expect(limitState(at(0.8), 'none')).toBe('warning');
    expect(limitState(at(1), 'none')).toBe('reached');
    expect(canApplyOrPublish(at(1), 'none')).toBe(false);
  });

  it('compte aussi les prestations du mois', () => {
    const activity = { earned12m: 0, jobsThisMonth: PARTICULIER_MAX_JOBS_PER_MONTH };
    expect(limitState(activity, 'none')).toBe('reached');
    expect(limitRatio({ ...activity, jobsThisMonth: 99 })).toBe(1);
  });

  it("ne s'applique plus au pro validé, mais reste pendant la vérification", () => {
    expect(limitState(at(2), 'approved')).toBe('none');
    expect(limitState(at(2), 'pending')).toBe('reached');
  });
});

describe("cycle d'une prestation", () => {
  it('suit le parcours normal', () => {
    const done = transition(booking, 'done', '2026-12-02T08:00:00.000Z');
    const validated = transition(done, 'validated', '2026-12-03T08:00:00.000Z');
    const released = transition(validated, 'released', '2026-12-03T08:00:00.000Z');
    expect(released).toMatchObject({
      status: 'released',
      doneAt: '2026-12-02T08:00:00.000Z',
      releasedAt: '2026-12-03T08:00:00.000Z',
    });
  });

  it('refuse les raccourcis', () => {
    expect(canTransition('paid', 'released')).toBe(false);
    expect(canTransition('disputed', 'validated')).toBe(false);
    expect(() => transition(booking, 'validated', booking.paidAt)).toThrow();
  });

  it("garde l'argent jusqu'au versement", () => {
    expect(isMoneyHeld('disputed')).toBe(true);
    expect(isMoneyHeld('released')).toBe(false);
  });

  it('valide automatiquement 48 h après la fin du travail', () => {
    const done = { status: 'done', doneAt: '2026-12-02T08:00:00.000Z' } as const;
    expect(autoValidationAt(done)?.toISOString()).toBe('2026-12-04T08:00:00.000Z');
    expect(validationTimeLeft(done, new Date('2026-12-02T10:00:00.000Z'))).toBe(46 * 3_600_000);
    expect(validationTimeLeft(done, new Date('2026-12-10T10:00:00.000Z'))).toBe(0);
  });

  it('arrête la validation automatique après un signalement', () => {
    expect(autoValidationAt({ status: 'disputed', doneAt: booking.paidAt })).toBeNull();
  });

  it("permet l'annulation gratuite jusqu'à 24 h avant", () => {
    const startsAt = '2026-12-05T06:00:00.000Z';
    expect(freeCancellationUntil(startsAt).toISOString()).toBe('2026-12-04T06:00:00.000Z');
    expect(canCancelForFree(startsAt, new Date('2026-12-04T06:00:00.000Z'))).toBe(true);
    expect(canCancelForFree(startsAt, new Date('2026-12-04T06:00:01.000Z'))).toBe(false);
  });

  it('réserve le choix aux identités vérifiées et le mode jobber aux personnes', () => {
    expect(canBeChosen('verified')).toBe(true);
    expect(canBeChosen('pending')).toBe(false);
    expect(canBeJobber({})).toBe(true);
    expect(
      canBeJobber({
        company: { siret: '1', legalName: 'a', legalForm: 'b', address: 'c', activity: 'd' },
      }),
    ).toBe(false);
  });
});

describe('textes légaux', () => {
  it('cite les articles du README et le rappel de la maquette', () => {
    expect(LEGAL_WARNING_BODY).toContain('L121-4 et L132-2 du Code de la consommation');
    expect(LEGAL_WARNING_BODY).toContain('L8224-1 du Code du travail');
    expect(CONTACT_BAN).toMatch(/^Il est interdit d'échanger vos coordonnées/);
  });
});

describe('affichage', () => {
  // Dimanche 20 décembre 2026, 12 h à Mayotte.
  const now = new Date('2026-12-20T09:00:00.000Z');

  it('écrit les montants en français', () => {
    expect(plain(formatMoney(4500))).toBe('45,00 €');
    expect(plain(formatMoney(123456789))).toBe('1 234 567,89 €');
    expect(plain(formatMoney(-6000))).toBe('−60,00 €');
    expect(plain(formatPrice(1500, 'hourly'))).toBe('15 €/h');
    expect(plain(formatPrice(1425, 'hourly'))).toBe('14,25 €/h');
  });

  it("utilise l'heure de Mayotte, même près de minuit", () => {
    expect(dayKey('2026-12-20T21:30:00.000Z')).toBe('2026-12-21');
    expect(mayotteDate(2026, 11, 26, 9).toISOString()).toBe('2026-12-26T06:00:00.000Z');
    expect(plain(formatWhen(mayotteDate(2026, 11, 26, 9), now))).toBe('Samedi à 9 h');
    expect(plain(formatWhen(mayotteDate(2026, 11, 21, 8, 5), now))).toBe('Demain à 8 h 05');
    expect(formatDay(mayotteDate(2026, 11, 27), now)).toBe('Dimanche 27 décembre');
  });

  it('écrit les créneaux et les durées', () => {
    const start = mayotteDate(2026, 11, 26, 14).toISOString();
    expect(plain(formatSlot(start, { kind: 'hourly', hours: 3 }))).toBe('14 h à 17 h');
    expect(plain(formatSlot(start, { kind: 'fixed' }))).toBe('14 h');
    expect(plain(formatTimeLeft(46 * 3_600_000))).toBe('46 h');
    expect(plain(formatTimeLeft(90_000))).toBe('2 min');
    expect(plain(formatAgo('2026-12-20T07:00:00.000Z', now))).toBe('il y a 2 h');
    expect(formatAgo('2026-12-19T07:00:00.000Z', now)).toBe('hier');
  });

  it('écrit les notes, téléphones et SIRET', () => {
    expect(formatRating({ sum: 110, count: 23 })).toBe('4,8');
    expect(formatRating({ sum: 0, count: 0 })).toBeNull();
    expect(formatPhone('0639000000')).toBe('0639 00 00 00');
    expect(formatSiret('12345678900012')).toBe('123 456 789 00012');
  });
});

describe('communes', () => {
  it('contient les 17 communes', () => {
    expect(COMMUNE_NAMES).toHaveLength(17);
    expect(Object.values(COMMUNES).every((c) => c.villages.length > 0)).toBe(true);
  });

  it('cherche sans accent ni apostrophe, et par village', () => {
    expect(searchCommunes('boueni')).toEqual(['Bouéni']);
    expect(searchCommunes('mtsang')).toContain("M'Tsangamouji");
    expect(searchCommunes('kaweni')).toEqual(['Mamoudzou']);
    expect(searchCommunes('zzz')).toEqual([]);
  });

  it('calcule une distance plausible', () => {
    expect(communeDistanceKm('Mamoudzou', 'Mamoudzou')).toBe(0);
    expect(communeDistanceKm('Mamoudzou', 'Koungou')).toBeLessThan(10);
    expect(communeDistanceKm('Mamoudzou', 'Kani-Kéli')).toBeGreaterThan(15);
  });
});

describe('formulaires', () => {
  it('vérifie téléphone, IBAN et date de naissance', () => {
    expect(isPhone('0639 00 00 00')).toBe(true);
    expect(isPhone('+262 639 00 00 00')).toBe(true);
    expect(isPhone('0639 00')).toBe(false);
    expect(isIban('FR76 1234 5678 9012 3456 7890 123')).toBe(true);
    expect(isIban('FR76 1234')).toBe(false);
    const now = new Date('2026-12-20T09:00:00.000Z');
    expect(isAdultBirthDate('14/03/1994', now)).toBe(true);
    expect(isAdultBirthDate('31/02/1994', now)).toBe(false);
    expect(isAdultBirthDate('21/12/2008', now)).toBe(false);
  });

  it("exige les conditions à l'inscription", () => {
    const form = {
      firstName: 'Nassim',
      lastName: 'Attoumani',
      commune: 'Mamoudzou',
      phone: '0639000000',
      email: 'nassim@exemple.fr',
      accepted: true,
    };
    expect(signUpSchema.safeParse(form).success).toBe(true);
    expect(signUpSchema.safeParse({ ...form, accepted: false }).success).toBe(false);
  });
});

describe('textes', () => {
  it('garde la ponctuation et les heures sur la même ligne', () => {
    expect(tidy('« Prêt » à 14 h ?')).toBe('«\u00A0Prêt\u00A0» à 14\u00A0h\u00A0?');
    expect(tidy('14 heures')).toBe('14 heures');
  });
});

describe('prénoms', () => {
  it('élide devant une voyelle', () => {
    expect(ofName('Ibrahim')).toBe("d'Ibrahim");
    expect(ofName('Echati')).toBe("d'Echati");
    expect(ofName('Faïza')).toBe('de Faïza');
  });
});
