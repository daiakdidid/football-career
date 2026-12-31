# Département 22 — Côtes-d'Armor : audit du vivier de 20 clubs 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**  
**PR initiale :** [#141](https://github.com/daiakdidid/football-career/pull/141). **Correction géographique :** [#143](https://github.com/daiakdidid/football-career/pull/143), fusionnée dans `main` (commit `4cab9c633080fd8353d09c2a6de005b7b1807d31`).

**Périmètre :** 20 clubs distincts dans 20 communes. Les 20 associations retenues figurent dans la liste officielle des équipes U13 engagées au 22 août 2026, publiée par le District de Football des Côtes-d'Armor. Le Racing Club de Dinan est implanté à Taden (siège et terrain), tandis que Dinan Léhon FC est implanté à Léhon. Ces communes limitrophes sont distinctes de Dinan.

## Méthode et preuves

La sélection privilégie des clubs autonomes et identifiables. Les ententes et groupements de jeunes (GJ) ne sont pas comptés comme clubs supplémentaires. Les 20 clubs ci-dessous sont présents dans le document officiel du District relatif aux équipes U13 engagées pour 2026-2027.

La localisation des clubs et des communes est recoupée avec le répertoire départemental Scorenco et les fiches individuelles. Une vérification plus précise a corrigé deux implantations qui étaient précédemment regroupées sous « Dinan » : le Racing Club de Dinan a son siège à Taden (2 route de Ploubalay), tandis que Dinan Léhon FC est situé à Léhon (Le Clos Gastel, 20 rue du Guinefort). Le District publie par ailleurs le règlement des championnats seniors 2026-2027, confirmant la structure compétitive départementale. La preuve U13 atteste une activité jeune ; elle ne signifie pas que le club n'accueille que les U13 et ne doit pas créer de limite d'âge artificielle.

Sources :
- District de Football des Côtes-d'Armor, *Catégorie U13 — équipes engagées au 22.08* (2026) : https://foot22.fff.fr/wp-content/uploads/sites/91/2026/08/U13-equipes-engagees-au-22.08.pdf
- District de Football des Côtes-d'Armor, *Règlement championnats Seniors District 22 — 2026-2027* : https://foot22.fff.fr/wp-content/uploads/sites/91/bsk-pdf-manager/3c18d2028bdc4d5bfa030b606fbf9b9a.pdf
- Scorenco, répertoire des clubs des Côtes-d'Armor : https://scorenco.com/football/clubs?department=22
- MonPetitClub, fiche RC Dinan (adresse à Taden, 2 équipes seniors 2026-2027) : https://monpetitclub.fr/clubs/rc-dinan-197007/
- TheFootData, fiche Racing Club de Dinan (R3 et D2 en 2026-2027) : https://thefootdata.com/clubs/racing-club-de-dinan?saison=2026
- TheFootData, fiche Dinan Léhon FC (commune de Léhon, N1 en 2026-2027) : https://thefootdata.com/en/clubs/dinan-lehon-fc
- Football Grand Ouest, annuaire des clubs du Grand Ouest : https://footballgrandouest.fr/annuaire-des-clubs/

## Les 20 clubs retenus

| # | Club affiché dans le jeu | Commune de référence | Activité vérifiée |
|---:|---|---|---|
| 1 | LANNION FC | Lannion | U13 — équipes engagées 2026-2027 |
| 2 | CS ROSPEZ | Rospez | U13 — équipes engagées 2026-2027 |
| 3 | JA PENVENAN | Penvénan | U13 — équipes engagées 2026-2027 |
| 4 | AS GRÂCES | Grâces | U13 — équipes engagées 2026-2027 |
| 5 | FC TREBEURDEN/PLEUMEUR-BODOU | Trébeurden | U13 — équipes engagées 2026-2027 |
| 6 | CS BÉGARD | Bégard | U13 — équipes engagées 2026-2027 |
| 7 | EN AVANT GUINGAMP | Guingamp | U13 — équipes engagées 2026-2027 |
| 8 | AS PLESTIN | Plestin-les-Grèves | U13 — équipes engagées 2026-2027 |
| 9 | ROSTRENEN FC | Rostrenen | U13 — équipes engagées 2026-2027 |
| 10 | LOUDEAC OSC | Loudéac | U13 — équipes engagées 2026-2027 |
| 11 | FC CENTRE BRETAGNE PLEMET | Plémet | U13 — équipes engagées 2026-2027 |
| 12 | RACING CLUB DE DINAN | Taden | U13 — équipes engagées 2026-2027 ; seniors R3/D2 |
| 13 | DINAN LÉHON FOOTBALL CLUB | Léhon | U13 — équipes engagées 2026-2027 ; seniors National 1 |
| 14 | STADE PLEUDIHENNAIS | Pleudihen-sur-Rance | U13 — équipes engagées 2026-2027 |
| 15 | AS TRELIVAN | Trélivan | U13 — équipes engagées 2026-2027 |
| 16 | STADE PLOUERAIS | Plouër-sur-Rance | U13 — équipes engagées 2026-2027 |
| 17 | US ERQUY | Erquy | U13 — équipes engagées 2026-2027 |
| 18 | LAMBALLE FC | Lamballe-Armor | U13 — équipes engagées 2026-2027 |
| 19 | AS TREGUEUX | Trégueux | U13 — équipes engagées 2026-2027 |
| 20 | US LANGUEUX | Langueux | U13 — équipes engagées 2026-2027 |

## Règles d'âge et réalisme

Les anciennes bornes génériques `minAge: 11` et `maxAge: 13` ont été retirées. Une participation U13 est une preuve d'activité, pas une restriction d'âge du club. Les règles générales du jeu et les limites d'âge explicitement vérifiées ailleurs continuent de s'appliquer.

Les groupements et ententes figurant dans le document officiel du District ne sont pas comptés comme associations supplémentaires. Les deux clubs de Dinan sont maintenus comme deux entrées distinctes, chacune devant être sélectionnable séparément dans le jeu.

## Contrôles de validation

- [x] 20 noms distincts présents dans la liste officielle U13 du District.
- [x] 20 communes de référence distinctes, après correction de Racing Club de Dinan vers Taden et de Dinan Léhon FC vers Léhon.
- [x] Rattachement explicite des 20 lieux au département `22`.
- [x] Présence des 20 communes dans le répertoire géographique du jeu.
- [x] Sources officielles de compétition et source secondaire de localisation enregistrées dans les fiches.
- [x] Suppression des bornes d'âge U13 génériques non justifiées.
- [x] Test navigateur sur la branche corrigée réussi (run 53028303539).
- [x] Fusion dans `main` après correction (PR #143, commit `4cab9c633080fd8353d09c2a6de005b7b1807d31`).
- [x] Tests navigateur sur `main` réussis (run 53028431985).
- [x] Déploiement GitHub Pages réussi (run 53028432013).
- [x] Test navigateur du site réellement publié réussi (run 53028478882).

**Statut final : département 22 validé, fusionné, déployé et vérifié sur le site publié.**
