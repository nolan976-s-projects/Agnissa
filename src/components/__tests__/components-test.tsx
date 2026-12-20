import { render, screen, userEvent } from '@testing-library/react-native';

import { AppText } from '../app-text';
import { badgeOf } from '../badge';
import { Button } from '../button';
import { ListStates } from '../states';

const person = {
  isCompany: false,
  isPro: false,
  identity: 'verified',
  rating: { sum: 9, count: 2 },
} as const;

describe('badgeOf', () => {
  it('donne le statut le plus utile', () => {
    expect(badgeOf(person)).toBe('Vérifié');
    expect(badgeOf({ ...person, rating: { sum: 0, count: 0 } })).toBe('Nouveau');
    expect(badgeOf({ ...person, isPro: true })).toBe('Pro');
    expect(badgeOf({ ...person, isPro: true, identity: 'pending' })).toBe('Non vérifié');
    expect(badgeOf({ ...person, isCompany: true })).toBe('Entreprise');
  });
});

describe('Button', () => {
  it('ne répond pas quand il est inactif', async () => {
    const onPress = jest.fn();
    await render(<Button title="Choisissez votre commune" disabled onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Choisissez votre commune' });
    expect(button).toBeDisabled();
    await userEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('ListStates', () => {
  const retry = jest.fn();
  const show = (state: 'full' | 'loading' | 'error' | 'offline', items: string[]) =>
    render(
      <ListStates
        query={{ state, items, retry, refreshing: false }}
        errorTitle="Impossible d'afficher les annonces"
        offlineText="Voici votre dernière visite."
        empty={{ title: 'Rien ici', body: 'Revenez plus tard.' }}
      >
        {(all) => all.map((item) => <AppText key={item}>{item}</AppText>)}
      </ListStates>,
    );

  it('affiche les cinq états', async () => {
    await show('loading', []);
    expect(screen.getByLabelText('Chargement')).toBeOnTheScreen();
    await show('full', []);
    expect(screen.getByText('Rien ici')).toBeOnTheScreen();
    await show('full', ['Tondre un jardin']);
    expect(screen.getByText('Tondre un jardin')).toBeOnTheScreen();
    await show('offline', ['Tondre un jardin']);
    expect(screen.getByText(/Voici votre dernière visite/)).toBeOnTheScreen();
    await show('error', []);
    await userEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
    expect(retry).toHaveBeenCalled();
  });
});
