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

## Statuts des comptes

- **Jobber particulier**, par défaut : plafonds fixés par Agnissa (montant encaissé sur 12 mois glissants, nombre de prestations par mois). Une alerte apparaît à 80 % du plafond. Une fois le plafond atteint, le jobber doit passer professionnel pour continuer.
- **Jobber professionnel** : uniquement une entreprise individuelle (micro-entreprise ou EI) dont le dirigeant est la personne vérifiée du compte. Il fournit SIRET, justificatif d'immatriculation et IBAN. Il n'a plus de plafond et ses factures sont faites automatiquement.
- **Prestataire particulier** ou **prestataire entreprise**. Une entreprise renseigne son SIRET et reçoit des factures à son nom. Une entreprise ne peut pas être jobber.

Un avertissement légal en rouge rappelle l'obligation de choisir le statut professionnel quand on agit à titre professionnel (art. L121-4 et L132-2 du Code de la consommation, art. L8224-1 du Code du travail).

## Écrans principaux

- **Mode Prestataire** : Accueil (tableau de bord), Trouver (recherche de jobbers), Publier, Mes annonces, Profil.
- **Mode Jobber** : Accueil (annonces par rangées : près de chez vous, dans votre domaine, autre chose), Prestations (agenda et historique), Publier (mes services), Messages, Profil.
- **Écrans communs** : présentation, choix du mode, connexion, inscription, détail d'une annonce, profils, candidature, récapitulatif et paiement, conversation (texte et vocal), suivi, validation, avis, portefeuille, vérification d'identité, passage en professionnel, paramètres (clair ou sombre, notifications, compte).

## Maquette

La maquette de référence est sur Claude Design : « Agnissa, maquette v0 ». Elle contient 33 écrans en clair et en sombre, ainsi que les états vide, chargement, erreur et hors connexion. Elle sert de référence visuelle et fonctionnelle, pas de code à reprendre.

## Technique

- **Application** : iOS et Android en React Native, avec la dernière version d'Expo (TypeScript, Expo Router).
- **Base de données, authentification, fichiers et messagerie temps réel** : Supabase (projet pas encore créé).
- **Paiements, argent gardé et versements** : Stripe (Stripe Connect pour les jobbers). Stripe accepte les entreprises de Mayotte, avec la France comme pays.

Règles de travail pour Claude : [CLAUDE.md](CLAUDE.md). Règles métier détaillées : [docs/regles-metier.md](docs/regles-metier.md). Design : [docs/design.md](docs/design.md).

## Statut

- La conception est terminée : maquette v0, corrections en cours.
- **Phase 1, en cours** : front end seul, avec des données et des images fictives, pour avoir un premier aperçu de l'app. Pas encore de Supabase ni de Stripe réels.
- **Phase 2** : brancher Supabase et Stripe.

## Lancer le projet (phase 1)

```bash
npm install
npx expo start
```

Ensuite, ouvrir l'app dans Expo Go, ou dans un simulateur iOS ou Android.
