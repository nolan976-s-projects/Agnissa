import { emptyProDraft, isVerifiedPerson, missingForPro, type ProDraft } from '../pro';

const user = { firstName: 'Nassim', lastName: 'Attoumani' };
const company = { siret: '', legalName: '', legalForm: '', address: '', activity: '' };
const draft: ProDraft = {
  ...emptyProDraft,
  firstName: 'nassim ',
  lastName: 'ATTOUMANI',
  birthDate: '14/03/1994',
};

describe('passer en professionnel', () => {
  it('refuse une société', () => {
    expect(missingForPro(2, draft, user, undefined)).toBe('Indiquez votre SIRET');
    expect(missingForPro(2, draft, user, { company, isSoleTrader: false })).toBe(
      'Société non acceptée',
    );
    expect(missingForPro(2, draft, user, { company, isSoleTrader: true })).toBeNull();
  });

  it('demande que le dirigeant soit la personne vérifiée', () => {
    expect(isVerifiedPerson(draft, user)).toBe(true);
    expect(missingForPro(3, draft, user, undefined)).toBeNull();
    expect(missingForPro(3, { ...draft, firstName: 'Salim' }, user, undefined)).toBe(
      'Dirigeant différent du compte',
    );
    expect(missingForPro(3, { ...draft, birthDate: '14/03' }, user, undefined)).toBe(
      'Indiquez la date de naissance',
    );
  });

  it("exige l'extrait, mais pas l'assurance", () => {
    expect(missingForPro(4, draft, user, undefined)).toBe("Ajoutez l'extrait");
    expect(missingForPro(4, { ...draft, registration: 'photo' }, user, undefined)).toBeNull();
  });
});
