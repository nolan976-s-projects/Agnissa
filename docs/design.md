# Design d'Agnissa

Le design suit la maquette Claude Design « Agnissa, maquette v0 », dont les fichiers sont dans `docs/maquette/` s'ils sont fournis. **Elle sert de référence visuelle et fonctionnelle : ne copie pas son code HTML**, qui repose sur un moteur de prototypage. Reprends ses textes, ses parcours, ses états et ses tokens.

Tokens (clair / sombre) :

| Rôle | Clair | Sombre |
|---|---|---|
| primary `p` | #0B2C5F | #A9C7F7 |
| onPrimary `sp` | #FFFFFF | #0A1730 |
| accent `c` | #0B2C5F | #1F4B93 |
| background `f` | #FFFFFF | #0A1424 |
| surface `e` | #FFFFFF | #101D33 |
| soft | #DCE7F5 | #223A60 |
| text `t` | #0D1D33 | #EEF3FA |
| secondary `s` | #55657D | #A5B5CC |
| line | #E3E9F2 | #22324C |
| disabled `d` | #A3B0C4 | #5C6F8C |
| border `b` | #C6D3E6 | #46608A |
| success `ok` | #1B7A4B | #2B8F5C |
| danger `ko` | #B3261E | #C63D33 |

- Police système (SF Pro sur iOS, Roboto sur Android). Texte courant en 17 px, texte secondaire en 15 px, titres en 24 à 34 px. Rayon des cartes : 14 px.
- Barre de navigation du bas propre à chaque mode, avec le bouton « + » (Publier) au centre.
- La barre de recherche flotte avec un effet verre (expo-blur), avec une alternative opaque si l'utilisateur a réduit la transparence.
- Quand on touche une photo d'annonce, elle s'agrandit jusqu'à l'écran de détail. Les autres transitions sont de légers glissements ou des fondus.
