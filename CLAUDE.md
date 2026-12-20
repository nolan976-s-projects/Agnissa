# CLAUDE.md

Agnissa : app mobile de services à domicile à Mayotte. Deux modes sur un même compte : **Jobber** (fait le travail) et **Prestataire** (cherche de l'aide et paie). Le produit est décrit dans README.md.

@AGENTS.md

AGENTS.md contient les règles Expo : vérifier la doc Expo versionnée plutôt que sa mémoire, et ajouter une dépendance avec `npx expo install`.

## Stack
Expo (dernier SDK), React Native, TypeScript strict, Expo Router, TanStack Query, Zustand, react-hook-form + zod. Supabase et Stripe arriveront plus tard.

## Phase actuelle : front end uniquement
- Pas de Supabase ni de Stripe réels, aucune clé, aucun appel backend.
- Les données fictives sont dans `src/mocks/`. Les écrans y accèdent uniquement par `src/services/`, qui contient les interfaces et l'implémentation mock.
- Le paiement est simulé.

## Commandes
- `npx expo start` : lancer l'app
- `npm run typecheck`, `npm run lint`, `npm test` : doivent passer avant chaque commit

## Structure
- `src/app/` : routes Expo Router (uniquement écrans et layouts)
- `src/components/` : interface réutilisable
- `src/theme/` : tokens et thème clair/sombre
- `src/domain/` : types et règles métier en fonctions pures testées
- `src/services/` : accès aux données
- `src/mocks/` et `assets/mock/` : démo
- `docs/` : références à lire au besoin

## Conventions
- Interface en français. Code en anglais, commentaires et commits en français.
- Montants en centimes (entiers), affichés `45,00 €`.
- Chaque liste prévoit les états plein, vide, chargement, erreur et hors connexion.
- Tout fonctionne en clair et en sombre.
- Accessibilité :
  - zones tactiles d'au moins 44 px ;
  - libellés sur les boutons-icônes ;
  - contraste de 4,5:1 minimum ;
  - respect de « Réduire les animations ».
- Icônes lucide, jamais d'emoji.

## Références
- `docs/regles-metier.md` : frais, cycle d'une prestation, contact, lieu, statuts, avis. À lire avant de toucher à `src/domain/` ou à un parcours.
- `docs/design.md` : tokens, typographie, composants. À lire avant de toucher à l'interface.
- Maquette : transmise depuis Claude Design. C'est la référence visuelle, mais ne copie pas son HTML.

## Skills (dans `.claude/skills/`)
- Tout le code : `ponytail` (changement le plus petit qui résout la tâche, économise les tokens).
- Nouvel écran ou nouvelle fonctionnalité : `mobile-taste`.
- Navigation (onglets, routes, modales) : `mobile-nav-plan`.
- Thème et tokens : `mobile-design-system`, en accord avec `docs/design.md`.
- Animations et gestes : `animate-expo`, `gestures`, `apple-design`.
- Vérifier un écran : `break-ui` (données extrêmes), `mobile-design-review`.
- Revue de code : `ponytail-review`. Choix d'une librairie : `pick-ui-library`.
- `ponytail-task-to-pr` publie sur GitHub : seulement si Nolan l'appelle.

## À ne pas faire
- Ne dis jamais « Provider ».
- N'invente pas de règle métier : ajoute un `TODO(décision)` et signale-le.
- Pas de photos de vraies personnes identifiables.
