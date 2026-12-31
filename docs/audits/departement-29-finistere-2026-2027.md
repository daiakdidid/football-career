# Département 29 — Finistère : audit du vivier de 20 clubs seniors 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**

## Périmètre et méthode

20 associations de football à 11, actives en 2026-2027, réparties dans 20 communes actuelles du Finistère. Le choix est établi à partir des groupes seniors D1 2026-2027 publiés par le District, avec vérification des fiches de club individuelles TheFootData. Le vivier compte chaque association une seule fois : une équipe réserve en D1 n'est pas comptée comme un club supplémentaire, et le niveau senior indiqué distingue l'équipe première du club de l'équipe de district qui figure dans les groupes.

Le District a publié officiellement les groupes D1/D2 le 22 juillet 2026. Le PDF officiel D1 indique les équipes engagées par groupe et permet d'identifier les équipes premières et réserves (notamment Milizac 3 et Plougastel 2). TheFootData est utilisé comme source secondaire pour les fiches individuelles, les affiliations, les communes de rattachement et les niveaux des équipes seniors. Le référentiel communal s'appuie sur le Code officiel géographique INSEE au 1er janvier 2026.

## Les 20 associations retenues

| # | Club | Commune actuelle | Niveau senior du club |
|---:|---|---|---|
| 1 | F.C. Gouesnou | Gouesnou | Départemental 1 |
| 2 | F.C. Lampaulais | Lampaul-Plouarzel | Départemental 1 |
| 3 | F. A. De La Rade Logonna Daoulas | Logonna-Daoulas | Départemental 1 |
| 4 | A.S. Landeda | Landéda | Départemental 1 |
| 5 | Et. Tregoroise De Plougasnou | Plougasnou | Départemental 1 |
| 6 | U.S. Plouigneau | Plouigneau | Départemental 1 |
| 7 | A.S. Santec | Santec | Départemental 1 |
| 8 | Papillons Bleus De Spezet | Spézet | Départemental 1 |
| 9 | U.S. Landeleausienne | Landeleau | Départemental 1 |
| 10 | Et.S. Pleyber Christ | Pleyber-Christ | Départemental 1 |
| 11 | Ent.S. Carantec Henvic | Carantec | Départemental 1 |
| 12 | Chevaliers Notre Dame Le Folgoet | Le Folgoët | Départemental 1 |
| 13 | Arzelliz Ploudalmezeau | Ploudalmézeau | Départemental 1 |
| 14 | La St Pierre De Milizac | Milizac-Guipronvel | National 2 (équipe 1) / Départemental 1 (équipe 3) |
| 15 | Plougastel F.C. | Plougastel-Daoulas | Régional 1 (équipe 1) / Départemental 1 (équipe 2) |
| 16 | U.S. Plougonvelin | Plougonvelin | Départemental 1 |
| 17 | J.S. Plogastel | Plogastel-Saint-Germain | Départemental 1 |
| 18 | C.A. Forestois | La Forêt-Fouesnant | Départemental 1 |
| 19 | F.C. Rosporden | Rosporden | Départemental 1 |
| 20 | Et.S. Beuzecoise | Beuzec-Cap-Sizun | Départemental 1 |

## Sources

### Officielles
- District de Football du Finistère, [groupes seniors D1-D2 2026-2027, publication du 22 juillet 2026](https://foot29.fff.fr/simple/groupes-d1-d2-saison-2026-2027/).
- District de Football du Finistère, [PDF officiel des groupes D1 2026-2027](https://foot29.fff.fr/wp-content/uploads/sites/94/2026/07/Groupes-D1-2026-2027.pdf).
- INSEE, [Code officiel géographique du Finistère au 1er janvier 2026](https://www.insee.fr/fr/metadonnees/geographie/departement/29-finistere).

### Sources secondaires
- TheFootData, [compétition Départemental 1 Finistère 2026-2027](https://thefootdata.com/en/competitions/departemental-1?organisme=finistere&saison=2026).
- Fiches individuelles des 20 clubs, renseignées dans `clubDetails`, pour recouper l'affiliation, l'activité 2026-2027 et le niveau senior.
- Les sources individuelles sont secondaires ; elles ne sont pas présentées comme documents officiels FFF.

## Contrôles de réalisme et d'âge

- 20 associations distinctes, 20 communes distinctes.
- Les clubs à plusieurs équipes seniors sont comptés une seule fois. Une réserve engagée en D1 ne devient pas un second club.
- Le niveau du club est celui de son équipe senior la mieux classée ; les participations d'équipes réserves à la D1 sont indiquées séparément.
- Les anciennes limites génériques U13 (11-13 ans) sont supprimées : elles ne constituent pas une preuve d'âge minimal.
- **Attention à l'âge de 5 ans :** l'existence d'une équipe senior ou d'une équipe U11/U13 ne prouve pas qu'un club accueille un enfant de 5 ans. Aucun accueil U6/U7 n'est affirmé pour les 20 clubs sans justificatif propre au club. Ils constituent un vivier de carrière et de destinations possibles ; l'éligibilité de départ à 5 ans doit être confirmée séparément club par club.

## Validation technique

- [x] 20 associations distinctes issues de la compétition senior officielle.
- [x] 20 communes distinctes, contrôlées par INSEE.
- [x] Réserves et équipes premières différenciées.
- [x] Sources officielles et secondaires distinguées.
- [x] Suppression des barrières d'âge U13 non prouvées.
- [x] Test navigateur sur la branche (GitHub Actions, run 1003).
- [x] Fusion dans `main` (PR #164, commit `2c7cb1a3023f192272f96e957a6aa13bb9d84fef`).
- [x] Tests navigateur sur `main` (GitHub Actions, run 1004, succès).
- [x] Déploiement GitHub Pages (run 764, succès).
- [x] Vérification du site publié par navigateur (Live browser verification, run 627, succès).

**Statut final : département 29 clôturé.** La version fusionnée a passé les tests navigateur sur `main`, le déploiement GitHub Pages et le test navigateur du site public. La réserve sur l'accueil U6/U7 individuel des 20 clubs est maintenue : aucune disponibilité à 5 ans n'est supposée sans preuve propre au club.
