# Département 21 — Côte-d'Or : audit du vivier de 20 clubs 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**  
**PR de données :** [#139](https://github.com/daiakdidid/football-career/pull/139), fusionnée dans `main` (commit `0aec1e07c48861528d84ee0fbbcf099c059a713e`).

**Périmètre :** 20 clubs distincts dans 18 communes de référence. Les 19 premiers disposent d'une activité U13 attestée dans le procès-verbal officiel du District du 9 décembre 2026 (Festival U13 2026-2027). Montbard Venarey Football est retenu sur la base de son engagement senior D1 2026-2027.

## Méthode et preuves

La sélection réutilise les 20 associations déjà présentes dans le jeu, après contrôle des noms, des communes et de leur activité. Les 19 structures U13 sont nommées dans le PV n°19 de la Commission Sportive du District de Côte-d'Or, notamment dans le tirage du deuxième tour du Festival U13 (page 5). Montbard Venarey Football figure dans le calendrier officiel Seniors D1 2026-2027.

Le répertoire secondaire TheFootData recense 93 clubs pour le District de Côte-d'Or, dont 87 ayant participé à la saison en cours ou à la précédente. Il fournit les communes de référence et permet de recouper l'implantation. Les tableaux 2026-2027 du championnat Seniors D1 et les poules D2/D3 confirment l'activité des clubs concernés.

Sources :
- District de Côte-d'Or, PV n°19 de la Commission Sportive du 9 décembre 2026 : https://cote-dor.fff.fr/wp-content/uploads/sites/49/bsk-pdf-manager/b704a44e19244eda37a0693e5478be27.pdf
- District de Côte-d'Or, calendrier officiel Seniors D1 2026-2027 : https://cote-dor.fff.fr/wp-content/uploads/sites/49/bsk-pdf-manager/1ac162200c4b75d804e14300307e98eb.pdf
- TheFootData, répertoire du District de Côte-d'Or et communes des clubs : https://thefootdata.com/en/districts/cote-d-or
- TheFootData, championnat Seniors D1 2026-2027 : https://thefootdata.com/competitions/departemental-1?organisme=cote-d-or&saison=2026
- TheFootData, championnat Seniors D3 2026-2027 : https://thefootdata.com/en/competitions/departemental-3?organisme=cote-d-or&saison=2026

## Les 20 clubs retenus

| # | Club affiché dans le jeu | Commune de référence | Activité vérifiée |
|---:|---|---|---|
| 1 | AS de Pouilly-en-Auxois | Pouilly-en-Auxois | U13 — Festival 2026-2027 |
| 2 | Cercle Football Talant | Talant | U13 — Festival 2026-2027 |
| 3 | Tilles FC | Varois-et-Chaignot | U13 — Festival 2026-2027 |
| 4 | FC Mirebellois Pontailler Lamarche | Pontailler-sur-Saône | U13 — Festival 2026-2027 |
| 5 | Dijon ULFE | Dijon | U13 — Festival 2026-2027 |
| 6 | US Cheminots Dijonnais | Dijon | U13 — Festival 2026-2027 |
| 7 | AS Fontaine d'Ouche | Dijon | U13 — Festival 2026-2027 |
| 8 | AS Quetigny | Quetigny | U13 — Festival 2026-2027 |
| 9 | Cercle Laïque Marsannay | Marsannay-la-Côte | U13 — Festival 2026-2027 |
| 10 | FC Neuilly-Crimolois-Sennecey | Neuilly-Crimolois | U13 — Festival 2026-2027 |
| 11 | AS Gevrey-Chambertin | Gevrey-Chambertin | U13 — Festival 2026-2027 |
| 12 | AS Beaunoise | Beaune | U13 — Festival 2026-2027 |
| 13 | AS Genlis | Genlis | U13 — Festival 2026-2027 |
| 14 | AS Seurre PB | Seurre | U13 — Festival 2026-2027 |
| 15 | AS Saint-Apollinaire | Saint-Apollinaire | U13 — Festival 2026-2027 |
| 16 | Chevigny Saint-Sauveur Football | Chevigny-Saint-Sauveur | U13 — Festival 2026-2027 |
| 17 | IS-Selongey Football | Selongey | U13 — Festival 2026-2027 |
| 18 | Fontaine-lès-Dijon FC | Fontaine-lès-Dijon | U13 — Festival 2026-2027 |
| 19 | ASFC Daix | Daix | U13 — Festival 2026-2027 |
| 20 | Montbard Venarey Football | Venarey-les-Laumes | Seniors D1 — 2026-2027 |

## Règles d'âge et réalisme

La présence d'une équipe U13 atteste une activité dans cette catégorie, mais ne signifie pas que le club n'accueille que les 11-13 ans. Les anciennes bornes génériques `minAge: 11` et `maxAge: 13` ont donc été supprimées. Les preuves de compétition restent documentaires ; elles ne bloquent pas l'accès au vivier. Les règles générales du jeu et les limites d'âge explicitement vérifiées ailleurs continuent de s'appliquer.

Les clubs de Dijon sont trois associations distinctes. Les clubs de Neuilly-Crimolois et de Pontailler-Lamarche gardent leur identité réelle ; aucun groupement de jeunes n'est compté comme club autonome supplémentaire.

## Contrôles de validation

- [x] 20 noms distincts et 20 fiches de club existantes contrôlées.
- [x] 18 communes de référence, dont les trois clubs de Dijon.
- [x] Rattachement explicite des 18 lieux au département `21`.
- [x] Répertoire des villes aligné sur les 18 communes ; correction de Montbard vers Venarey-les-Laumes pour Montbard Venarey Football.
- [x] Sources officielles de compétition et source secondaire de localisation enregistrées dans les fiches.
- [x] Suppression des bornes d'âge U13 génériques non justifiées.
- [x] Test navigateur sur la branche réussi (run 53027374885).
- [x] Fusion dans `main` (PR #139).
- [x] Tests navigateur sur `main` réussis (run 53027487669).
- [x] Déploiement GitHub Pages réussi (run 53027487677).
- [x] Test navigateur du site réellement publié réussi (run 53027538366).

**Statut final : département 21 validé, fusionné, déployé et vérifié sur le site publié.**
