# Département 30 — Gard : audit du vivier de 20 clubs seniors 2026-2027

**État : audit sur branche ; validation finale après tests, fusion et publication.**

## Périmètre et méthode

20 associations de football à 11 ayant une équipe senior engagée en 2026-2027, réparties dans 20 communes distinctes du Gard. La sélection croise les championnats D1 et D2 du District Gard-Lozère. Les équipes réserves engagées en D1/D2 ne sont jamais comptées comme des associations supplémentaires : les niveaux de l'équipe première et de l'équipe de district sont distingués lorsque cela s'applique.

Le District Gard-Lozère publie un annuaire officiel 2026-2027 et des documents de compétition / reprogrammation contenant des rencontres D1 à D4. Le PV de l'assemblée générale de novembre 2026 confirme par ailleurs l'activité institutionnelle de nombreux clubs du territoire. TheFootData sert de source secondaire pour les fiches de club individuelles, l'affiliation, l'adresse/commune et la composition des équipes seniors. L'INSEE constitue la référence officielle des communes du département.

## Les 20 associations retenues

| # | Club | Commune actuelle | Niveau senior |
|---:|---|---|---|
| 1 | Emulation S. Le Grau Du Roi | Le Grau-du-Roi | Régional 1 (équipe 1) / Départemental 1 (équipe 2) |
| 2 | Et.S. Sumenoise | Sumène | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 3 | O.C. Redessan | Redessan | Départemental 1 (équipe 1) / Départemental 2 (équipe 2) |
| 4 | F.C. Pays Viganais Aigoual | Le Vigan | Départemental 1 |
| 5 | F.C. Val De Ceze | Cornillon | Départemental 1 |
| 6 | Athletic Club Pissevin Valdegour | Nîmes | Départemental 1 |
| 7 | U.S. Salinieres Aigues Mortes | Aigues-Mortes | Régional 1 (équipe 1) / Départemental 1 (équipe 2) |
| 8 | Football Club Cabassut | Gallargues-le-Montueux | Départemental 1 |
| 9 | C. A. Bessegeois | Bessèges | Départemental 1 |
| 10 | A. Esp. Et Culture | Saint-Gilles | Départemental 1 |
| 11 | U.S. Monobletoise | Monoblet | Départemental 1 |
| 12 | F.C. Chusclan Laudun L'Ardoise | Laudun-l'Ardoise | Départemental 1 |
| 13 | Av.S. Roussonnais | Rousson | Régional 1 (équipe 1) / Départemental 2 (équipe 2) |
| 14 | St.O. Aimargues | Aimargues | Régional 2 (équipe 1) / Départemental 2 (équipe 2) |
| 15 | A.S. De Caissargues | Caissargues | Départemental 2 |
| 16 | F. C. Langlade | Langlade | Départemental 2 |
| 17 | A.S. St Christol Lez Ales | Saint-Christol-lez-Alès | Départemental 2 |
| 18 | Ent Football Vezenobres-Cruviers - EFVC | Vézénobres | Départemental 2 |
| 19 | Ent. Sportive Pays D'Uzes | Uzès | Départemental 2 |
| 20 | O. St Hilaire / La Jasse | Saint-Hilaire-de-Brethmas | Départemental 2 |

## Sources

### Officielles
- District Gard-Lozère, [Annuaire officiel 2026-2027](https://gard-lozere.fff.fr/wp-content/uploads/sites/76/2026/10/ANNUAIRE-2026-2027-MAJJJJJ-2-20.10.2026.pdf).
- District Gard-Lozère, [PV de reprogrammation des championnats seniors 2026-2027](https://gard-lozere.fff.fr/wp-content/uploads/sites/76/bsk-pdf-manager/ff92788d446cf509772e4146e787876c.pdf).
- District Gard-Lozère, [PV d'assemblée générale du 21 novembre 2026](https://gard-lozere.fff.fr/wp-content/uploads/sites/76/bsk-pdf-manager/20869d0a5ff7a49e34e111f7f1c62e63.pdf).
- INSEE, [département du Gard — Code officiel géographique 2026](https://www.insee.fr/fr/metadonnees/geographie/departement/30-gard).

### Sources secondaires
- TheFootData, [Départemental 1 Gard-Lozère 2026-2027](https://thefootdata.com/competitions/departemental-1?organisme=gard-lozere&saison=2026).
- TheFootData, [Départemental 2, poule A](https://thefootdata.com/competitions/departemental-2?organisme=gard-lozere&poule=452961-1-1&saison=2026) et [poule B](https://thefootdata.com/competitions/departemental-2?organisme=gard-lozere&poule=452961-1-2&saison=2026).
- Les fiches individuelles des 20 clubs sont inscrites dans `clubDetails`. Elles servent au recoupement des communes, affiliations et équipes seniors ; elles ne sont pas présentées comme des documents officiels FFF.

## Contrôles de réalisme et d'âge

- 20 associations distinctes, dans 20 communes distinctes.
- D1 et D2 sont utilisées pour constituer un vivier de carrière réaliste ; le niveau indiqué est celui de l'équipe senior la mieux classée du club, avec mention des réserves D1/D2 lorsqu'elles sont pertinentes.
- Les clubs à équipes multiples sont comptés une seule fois.
- Les limites génériques U13 (11–13 ans) ne sont pas conservées comme limites d'accès au club.
- **À 5 ans :** l'activité senior ne prouve pas l'accueil d'un enfant de 5 ans. Aucun accueil U6/U7 n'est affirmé pour les 20 clubs sans justificatif propre au club. Ils forment un vivier de carrière et de transferts ; le club de départ à 5 ans doit être confirmé individuellement.

## Validation technique

- [x] 20 associations distinctes.
- [x] 20 communes distinctes.
- [x] D1/D2 et équipes premières/réserves distinguées.
- [x] Sources officielles et secondaires distinguées.
- [x] Suppression des limites U13 non justifiées.
- [x] Test navigateur sur la branche (GitHub Actions, run 1022, succès).
- [x] Fusion dans `main` (PR #172, commit `3b81f5902f1e0e4ec08d488d4e40a0a32313183b`).
- [x] Tests navigateur sur `main` (GitHub Actions, run 1026, succès).
- [x] Déploiement GitHub Pages (GitHub Actions, run 767, succès).
- [x] Vérification du site publié par navigateur (Live browser verification, run 630, succès).

**Statut final : département 30 clôturé.** Les tests de branche, les tests navigateur sur `main`, le déploiement GitHub Pages et la vérification navigateur du site public ont tous réussi. Les 20 associations sont intégrées dans le jeu. La réserve sur l'accueil U6/U7 individuel reste maintenue : aucun accueil à 5 ans n'est supposé sans preuve propre au club.
