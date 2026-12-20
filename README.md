# Agnissa

Agnissa met en relation, partout à Mayotte, les personnes qui ont besoin d'un service à la maison et celles qui savent le faire : ménage, jardinage, coiffure, petits travaux, déménagement, et plus encore.

L'argent est payé par carte dans l'application, gardé par Agnissa, puis versé au jobber quand le travail est validé.

## Les deux modes

Un même compte peut passer d'un mode à l'autre à tout moment, depuis l'accueil ou le profil.

| Mode | Qui | Ce qu'il fait |
|---|---|---|
| **Jobber** | La personne qui fait le travail | Parcourt les annonces, candidate en proposant son prix, publie ses propres annonces de services, réalise la prestation, est payé. |
| **Prestataire** | La personne ou l'entreprise qui cherche de l'aide et paie | Publie une annonce, compare les candidats, choisit et paie, valide le travail, laisse un avis. Peut aussi proposer un job directement à un jobber. |

## Comment ça marche

1. Le prestataire publie une annonce. Il indique la catégorie, le titre, les détails, les photos, le jour et l'heure souhaités, le lieu, et le mode de prix (à l'heure avec un nombre d'heures, ou au forfait).
2. Les jobbers candidatent. Chacun propose son prix et peut joindre un mot.
3. Le prestataire compare les candidats (note, avis, nombre de prestations, prix total), en choisit un et paie par carte. L'argent est gardé.
4. La messagerie s'ouvre et l'adresse exacte devient visible pour le jobber. **On ne discute jamais avant le paiement.**
5. Le jobber fait le travail, puis le déclare terminé.
6. Le prestataire a 48 h pour valider ou signaler un problème. Sans réponse, la validation est automatique. Un signalement bloque le versement.
7. L'argent arrive dans le portefeuille du jobber, qui le retire vers son compte bancaire.
8. Chacun laisse un avis sur l'autre.

## Frais

15 % au total : **10 % payés par le prestataire** et **5 % retenus sur le jobber**. Les frais sont toujours affichés avant de s'engager.

Exemple : 3 h à 15 €/h font 45 €. Le prestataire paie 49,50 € et le jobber reçoit 42,75 €.

## Confiance et sécurité

- **Vérification d'identité obligatoire** avant qu'un jobber puisse être choisi et payé. On peut s'inscrire, publier et candidater avant.
- **Adresse cachée** jusqu'au paiement. Avant, les candidats ne voient que la commune et le village.
- **Interdiction de contacter l'autre ou de payer en dehors d'Agnissa.** Un rappel l'affiche sur la candidature, le profil et chaque nouvelle conversation.
- **Annulation gratuite** par le prestataire jusqu'à 24 h avant la prestation.

## Statut

- **Phase 1, faite** : front end complet, avec des données et des images fictives. Aucune clé, aucun serveur : le paiement, les vérifications et les réponses des autres personnes sont simulés.
- **Phase 2** : brancher Supabase et Stripe.

## Lancer le projet

```bash
npm install
npx expo start
```

Ouvrir ensuite l'app dans Expo Go (iOS ou Android), ou dans un simulateur.

Avant chaque commit : `npm run typecheck`, `npm run lint` et `npm test`.

### La démo

Tout ce qu'on fait est gardé sur le téléphone. Les autres personnes répondent seules, en quelques secondes :

- des candidats arrivent 5 secondes après la publication d'une annonce ;
- une candidature est acceptée et payée après 8 secondes, **si l'identité est vérifiée** ;
- le jobber répond, puis termine le travail, après le premier message du prestataire ;
- l'identité et le dossier professionnel sont validés après 6 secondes.

À savoir :

- un SIRET qui finit par 9 est celui d'une société, les autres sont des entreprises individuelles ;
- **Paramètres → Réinitialiser la démo** revient au point de départ ;
- **Paramètres → Galerie des états**, en développement seulement, force chaque liste en vide, chargement, erreur ou hors connexion, et change l'identité, le statut professionnel et les plafonds.

## Structure

| Dossier | Contenu |
|---|---|
| `src/app/` | Écrans et navigation (Expo Router) : `jobber/`, `prestataire/` et les écrans communs |
| `src/components/` | Interface réutilisable |
| `src/theme/` | Couleurs claires et sombres, rayons, durées |
| `src/domain/` | Types et règles métier, en fonctions pures testées |
| `src/services/` | Accès aux données : contrat dans `types.ts`, version de démo dans `mock/` |
| `src/state/` | Session et préférences, gardées sur le téléphone |
| `src/mocks/`, `assets/mock/` | Données, portraits et photos fictifs |

## Brancher Supabase et Stripe (phase 2)

Les écrans ne connaissent que `src/services/types.ts`. Ils n'ont pas à changer.

1. Créer `src/services/supabase/`, avec une implémentation de l'interface `Services`.
2. Remplacer `mockServices` par cette version dans `src/services/index.ts`. On peut avancer service par service : `{ ...mockServices, listings: supabaseListings }`.
3. Relier `subscribe` au temps réel de Supabase : l'app relit ses données à chaque appel.
4. Envoyer les photos et les vocaux dans Supabase Storage. Aujourd'hui, ce sont des fichiers du téléphone.
5. Supprimer `src/mocks/`, `assets/mock/`, `src/services/mock/`, le service `demo` et la galerie des états.

Points à ne pas rater :

- **Le serveur décide.** Les frais, les plafonds, l'identité vérifiée et les changements de statut doivent être revérifiés côté serveur. `src/domain/` peut y être repris tel quel.
- **L'adresse exacte** ne doit quitter le serveur qu'après le paiement, et jamais avec une simple annonce.
- **Stripe** : remplacer la carte fictive de `src/app/prestataire/checkout/` par la feuille de paiement Stripe, garder l'argent puis le verser avec Stripe Connect. Les clés secrètes restent sur le serveur.
- **La validation automatique à 48 h** est faite par l'app dans la démo. Il faudra une tâche planifiée sur le serveur.
- **Carte** : Android demande une clé Google Maps pour l'app publiée. Expo Go fonctionne sans.
- **Appels** : l'écran est simulé. Le numéro masqué demande un opérateur de téléphonie.

Les questions encore ouvertes sont marquées `TODO(décision)` dans le code.
