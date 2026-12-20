# Règles métier d'Agnissa

Source de vérité pour la logique de l'app. Elles sont codées en fonctions pures testées dans `src/domain/`.

## Vocabulaire
- Les deux modes s'appellent « Jobber » et « Prestataire ». N'utilise jamais « Provider ».
- Une « annonce » est un besoin publié par un prestataire. Un « service » est une annonce de service publiée par un jobber. Une « candidature » est la réponse d'un jobber à une annonce. Une « prestation » est un travail payé.

## Argent
- Tous les montants sont stockés en **centimes (entiers)** et affichés au format `45,00 €`.
- Prix du jobber `P` : le prestataire paie `P + 10 %` et le jobber reçoit `P − 5 %`. Agnissa garde 15 %.
- Arrondi : chaque frais est arrondi au centime le plus proche.
- Exemple : 3 h × 15 €/h = 4500 c. Le prestataire paie 4950 c (49,50 €) et le jobber reçoit 4275 c (42,75 €).
- Deux modes de prix par annonce : **à l'heure** (taux × nombre d'heures) ou **au forfait**. Pas de devis sur place.

## Cycle d'une annonce et d'une prestation
`publiée → candidatures → choisie et payée (argent gardé) → terminée par le jobber → validée (manuellement, ou automatiquement après 48 h) → versée`.
Il existe aussi les branches `problème signalé` (argent gardé, validation automatique arrêtée) et `annulée`.
- Le prestataire peut annuler gratuitement jusqu'à 24 h avant. La règle pour une annulation tardive ou une annulation par le jobber n'est **pas encore décidée** : ne l'invente pas, et laisse un TODO visible.
- Un prestataire peut aussi **proposer un job** directement à un jobber depuis son profil.

## Contact
- **Aucune messagerie avant le paiement.** Le jobber peut joindre un mot à sa candidature, et ce mot s'affiche chez le prestataire.
- Après le paiement, la conversation s'ouvre : texte, **messages vocaux** (maintenir pour enregistrer, glisser pour annuler, bulle avec onde et durée) et messages système.
- Afficher le rappel « Il est interdit d'échanger vos coordonnées ou de vous faire payer en dehors d'Agnissa… » sur Candidater, sur le profil et en tête de chaque nouvelle conversation.

## Lieu
- La commune se choisit avec un champ de recherche (17 communes de Mayotte : Acoua, Bandraboua, Bandrélé, Bouéni, Chiconi, Chirongui, Dembéni, Dzaoudzi, Kani-Kéli, Koungou, Mamoudzou, M'Tsangamouji, Mtsamboro, Ouangani, Pamandzi, Sada, Tsingoni), puis le village.
- L'adresse se donne **dans chaque annonce**, pas à l'inscription : point sur la carte et repères (par exemple « portail bleu, après la mosquée »).
- Avant le paiement, on ne voit que la commune et le village. Après, l'adresse, le point et les repères, avec un bouton Itinéraire.
- Fuseau horaire `Indian/Mayotte` (UTC+3). Téléphones au format `0639 00 00 00`.

## Identité et statuts
- La vérification d'identité est obligatoire pour qu'un jobber soit **choisi et payé**. Il peut s'inscrire, publier et candidater avant. Les états sont : non vérifié, en cours, vérifié, photo à refaire.
- **Jobber particulier** (par défaut) : plafonds configurables dans `src/domain/limits.ts` (`PARTICULIER_MAX_12M_CENTS`, `PARTICULIER_MAX_JOBS_PER_MONTH`, valeurs fictives pour l'instant). Une alerte s'affiche à 80 %. Une fois le plafond atteint, plus de candidature ni de publication de service tant que le compte n'est pas pro.
- **Jobber pro** : uniquement une entreprise individuelle (micro ou EI). Il fournit son SIRET (recherche simulée qui remplit raison sociale, forme, adresse et code APE), son dirigeant, qui doit être la personne vérifiée, un justificatif d'immatriculation, une RC pro facultative et un IBAN. Il reçoit un badge Pro et ses factures sont automatiques.
- **Prestataire** : particulier ou entreprise (SIRET, raison sociale, adresse de facturation, contact, factures à son nom). **Une entreprise ne peut jamais passer en mode jobber.**
- Afficher l'avertissement légal en rouge (texte exact dans `src/domain/legal.ts`) sur l'écran Choix, sur Proposer mes services et sur l'étape 1 de Passer en pro.

## Avis
Les avis vont dans les deux sens : le prestataire note le jobber et le jobber note le prestataire. Note sur 5 et commentaire facultatif, visible avec le prénom.

## Données de démo
Un seul utilisateur connecté, **Nassim**, qui garde la même identité dans les deux modes. En mode Jobber, il fait du ménage. En mode Prestataire, il publie ses propres annonces et engage d'autres jobbers. Il n'est jamais candidat à ses propres annonces. Les autres personnes (Echati, Daoud, Zaïna, Ibrahim, Moina, Faïza, Soilihi, Anli…) sont fictives.
