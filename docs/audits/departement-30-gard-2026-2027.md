# Département 30 — Gard : audit du vivier de 20 clubs seniors 2026-2027

**État : audit sur branche ; validation finale après tests, fusion et publication.**

## Périmètre et méthode

20 associations de football à 11 avec une activité senior documentée en 2026-2027, réparties dans 20 communes actuelles du Gard. La sélection croise les calendriers officiels D1 et D2 du District Gard-Lozère et les fiches individuelles TheFootData. Le District Gard-Lozère couvre également la Lozère : les 20 clubs retenus ici sont localisés dans le Gard (30), et les communes sont contrôlées avec le Code officiel géographique INSEE.

Les clubs possédant plusieurs équipes seniors sont comptés une seule fois. Le niveau indiqué précise l'équipe première et, lorsque pertinent, l'équipe départementale apparaissant dans les calendriers. Les réserves D1/D2 ne sont jamais comptées comme des clubs autonomes supplémentaires.

## Les 20 associations retenues

| # | Club | Commune actuelle | Niveau senior du club |
|---:|---|---|---|
| 1 | Emulation S. Le Grau Du Roi | Le Grau-du-Roi | Régional 1 (équipe 1) / Départemental 1 (équipe 2) |
| 2 | Et.S. Sumenoise | Sumène | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 3 | O.C. Redessan | Redessan | Départemental 1 (équipe 1) / Départemental 2 (équipe 2) |
| 4 | F. C. Pays Viganais Aigoual | Le Vigan | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 5 | F. C. Val De Ceze | Cornillon | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 6 | Athletic Club Pissevin Valdegour | Nîmes | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 7 | U.S. Salinieres Aigues Mortes | Aigues-Mortes | Régional 1 (équipe 1) / Départemental 1 (équipe 2) |
| 8 | Football Club Cabassut | Gallargues-le-Montueux | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 9 | C. A. Bessegeois | Bessèges | Départemental 1 (équipe 1) / Départemental 2 (équipe 2) |
| 10 | A. Esp. Et Culture | Saint-Gilles | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 11 | U.S. Monobletoise | Monoblet | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 12 | F.C. Chusclan Laudun L'Ardoise | Laudun-l'Ardoise | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 13 | Av.S. Roussonnais | Rousson | Régional 1 (équipe 1) / Départemental 2 (équipe 2) |
| 14 | St.O. Aimargues | Aimargues | Régional 2 (équipe 1) / Départemental 2 (équipe 2) |
| 15 | F.C. Vauverdois | Vauvert | Régional 1 (équipe 1) / Départemental 2 (équipe 2) |
| 16 | A.S. De Caissargues | Caissargues | Départemental 2 (équipe 1) |
| 17 | F. C. Langlade | Langlade | Départemental 2 (équipe 1) / Départemental 4 (équipe 2) |
| 18 | A.S. St Christol Lez Ales | Saint-Christol-lez-Alès | Départemental 2 (équipe 1) / Départemental 3 (équipe 2) |
| 19 | Ent Football Vezenobres-Cruviers - Efvc | Vézénobres | Départemental 2 (équipe 1) / Départemental 4 (équipe 2) |
| 20 | O.C. Bellegarde | Bellegarde | Départemental 2 (équipe 1) |

## Sources

### Officielles
- District Gard-Lozère, [calendrier officiel Seniors Départemental 1 2026-2027](https://gard-lozere.fff.fr/wp-content/uploads/sites/76/bsk-pdf-manager/3c31640a39cb0c1c457266869bc72bea.pdf).
- District Gard-Lozère, [calendrier officiel Seniors Départemental 2 — poule A 2026-2027](https://gard-lozere.fff.fr/wp-content/uploads/sites/76/bsk-pdf-manager/d4748345d91833c01ea8a01602fb127e.pdf).
- District Gard-Lozère, [documents compétitions 2026-2027](https://gard-lozere.fff.fr/documents/?cid=249&pid=0&scid=609&sid=16&sscid=-1).
- INSEE, [Code officiel géographique du Gard au 1er janvier 2026](https://www.insee.fr/fr/metadonnees/geographie/departement/30-gard).

### Sources secondaires
- TheFootData, [compétition Départemental 1 Gard-Lozère 2026-2027](https://thefootdata.com/competitions/departemental-1?organisme=gard-lozere&poule=452960-1-1&saison=2026).
- TheFootData, [compétition Départemental 2 Gard-Lozère — poule A 2026-2027](https://thefootdata.com/competitions/departemental-2?organisme=gard-lozere&poule=452961-1-1&saison=2026).
- Les fiches individuelles des 20 clubs sont renseignées dans `clubDetails` pour contrôler affiliation, commune et activité senior.

## Contrôles de réalisme et d'âge

- 20 associations distinctes, 20 communes distinctes.
- Les clubs à équipes multiples sont comptés une seule fois ; les équipes premières et réserves sont différenciées.
- Les clubs dont l'équipe première évolue en Régional sont conservés à leur niveau réel, même si une réserve participe au championnat départemental.
- Les anciennes limites génériques U13 (11-13 ans) sont supprimées : elles ne constituent pas une preuve d'âge minimal.
- **Attention à l'âge de 5 ans :** une activité senior ne prouve pas l'accueil d'un enfant de 5 ans. Aucun accueil U6/U7 n'est affirmé pour les 20 clubs sans justificatif propre au club. Ils constituent un vivier de carrière et de destinations possibles ; l'éligibilité de départ à 5 ans doit être confirmée séparément club par club.

## Validation technique

- [x] 20 associations distinctes issues des compétitions seniors officielles.
- [x] 20 communes distinctes, contrôlées par INSEE.
- [x] Réserves et équipes premières différenciées.
- [x] Sources officielles et secondaires distinguées.
- [x] Suppression des barrières d'âge U13 non prouvées.
- [ ] Test navigateur sur la branche.
- [ ] Fusion dans `main`.
- [ ] Tests navigateur sur `main`.
- [ ] Déploiement GitHub Pages.
- [ ] Vérification du site publié.

**Statut final : en attente des tests, de la fusion et de la vérification du site publié.**
