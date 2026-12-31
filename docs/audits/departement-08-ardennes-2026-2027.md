# Département 08 — Ardennes : audit du vivier de 20 clubs 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**  
**Base initiale :** PR [#85](https://github.com/daiakdidid/football-career/pull/85).  
**Consolidation du vivier :** PR [#99](https://github.com/daiakdidid/football-career/pull/99), remplacement de US Machault par OCPAM pour aligner les données intégrées sur la liste auditée de 20 clubs.
**Correction des seuils d'âge :** PR [#101](https://github.com/daiakdidid/football-career/pull/101), retrait des limites non vérifiées et conservation des minima confirmés pour l'AS de Mouzon (3 ans) et OCPAM (6 ans).  
**Contrôles finaux réussis :** Chromium sur la branche (run [53011092693](https://github.com/daiakdidid/football-career/actions/runs/53011092693)), Chromium sur `main` (run [53011130870](https://github.com/daiakdidid/football-career/actions/runs/53011130870)), déploiement Pages (run [53011130962](https://github.com/daiakdidid/football-career/actions/runs/53011130962)) et test du site public (run [53011177137](https://github.com/daiakdidid/football-career/actions/runs/53011177137)).  
**Périmètre :** 20 clubs distincts dans 20 communes de référence du département des Ardennes (08).

## Méthode et niveau de preuve

La sélection repose d'abord sur le championnat U13 « Scierie Collet » 2026-2027 : six poules et 63 équipes. Les 20 clubs du vivier retenu figurent dans les groupes de première phase, ce qui confirme une activité U13 planifiée pour la saison en cours. Les équipes 2 et 3 d'un même club ne sont pas comptées comme des clubs supplémentaires.

Le District des Ardennes confirme officiellement l'ouverture des engagements 2026-2027 pour les catégories seniors, U13/U15/U18, féminines et vétérans. Le répertoire TheFootData et les fiches des clubs complètent le contrôle des communes de référence et de l'activité. Le club OCPAM est vérifié séparément par sa fiche et son équipe U13 M3 : son adresse de référence est à Prix-lès-Mézières.

**Règle de prudence :** une catégorie non documentée n'est pas inventée. Les catégories d'âge renseignées dans le jeu sont des repères documentaires ; elles ne doivent pas devenir un blocage automatique pour les autres âges. Un âge minimum n'est appliqué que lorsqu'il est explicitement confirmé par une source du club ou une source institutionnelle ; aucun maximum non vérifié n'est imposé. Les seuils confirmés dans ce vivier sont 3 ans pour l'AS de Mouzon (baby-foot annoncé par la mairie) et 6 ans pour OCPAM (école de football U6-U13 indiquée par le club).

## Les 20 clubs intégrés

| # | Nom dans le jeu | Commune de référence | Repère d'activité 2026-2027 | Source de vérification |
|---:|---|---|---|---|
| 1 | AS Tournes Renwez Mazures Arreux Montcornet | Renwez | U13 D1, U15 D1, U17 R2/D1, U19 D1 | https://thefootdata.com/clubs/asptournes-renwez-mazures-arreux-montcornet?equipe=104365-U13-1&saison=2026 |
| 2 | Joyeuse de Warcq | Warcq | U13 D1, U15 D1 | https://thefootdata.com/clubs/joyeuse-de-warcq?equipe=6332-U13-1&saison=2026 |
| 3 | CA Villers-Semeuse | Villers-Semeuse | U13 D1, U15 R1/R2, U19 D1 | https://thefootdata.com/clubs/ca-villers-semeuse?equipe=12423-U13-1&saison=2026 |
| 4 | CS Sedan Ardennes | Sedan | U13 D1, U15 R1, U17 R1, U18F R2, U20 R1 | https://thefootdata.com/clubs/cs-sedan-ardennes?equipe=380-U13-2&saison=2026 |
| 5 | ENT.S Charleville | Charleville-Mézières | U13 D1/D2, U14/U16 interdistrict, U18 | https://www.sportcorico.com/clubs/ents-charleville |
| 6 | US Flize | Flize | U13 District, U14/U15, U16 interdistrict, U18 | https://www.sportcorico.com/clubs/us-flize |
| 7 | FC Bogny-sur-Meuse | Bogny-sur-Meuse | U13 D1/D2/D3, U15 R2/D2, U18 | https://www.sportcorico.com/clubs/fc-bogny-smeuse |
| 8 | AS Bourg Rocroi | Rocroi | U13 D1/D2/D3, U15 D2, U18 D1 | https://monpetitclub.fr/clubs/as-bourg-rocroi-23031/ |
| 9 | FC de Haybes | Haybes | U13 D2, U14 D1, U18 | https://www.sportcorico.com/clubs/fc-de-haybes |
| 10 | Rethel Sportif Football | Rethel | École de football, U13 D1 et équipe senior 2 en District 2 · 2026-2027 | https://villederethel.fr/directory/foot-rethel/ |
| 11 | AS de Mouzon | Mouzon | Baby-foot dès 3 ans, U13 D3 et équipes seniors en District · 2026-2027 | https://www.mouzon.fr/vivre-a-mouzon/associations/ |
| 12 | US Bazeilles | Bazeilles | U13 D1/D2, U14 régional, U16 R2, U18 R2/D1 | https://www.sportcorico.com/clubs/bazeilles-us |
| 13 | US Les Ayvelles | Les Ayvelles | U13 D1/D2, U15, U16, U18 R2 | https://monpetitclub.fr/clubs/us-les-ayvelles-17768/ |
| 14 | ES Juniville | Juniville | U13 D3, U15 D1/D2, U18 D2 | https://www.sportcorico.com/clubs/et-s-de-juniville?season=2026-2027 |
| 15 | RC Nouzonville | Nouzonville | U13 D3, U14 District | https://www.sportcorico.com/clubs/rc-nouzonville |
| 16 | Liart/Signy L'Abbaye FC | Signy-l'Abbaye | U13 D3, U15 District | https://www.sportcorico.com/clubs/liartsigny-l-abbaye-f-c |
| 17 | Qui Vive Douzy | Pure | U13 D2/D3, U15 D1/D2, U16 interdistrict, U18 | https://www.sportcorico.com/clubs/qui-vive-douzy |
| 18 | AM.S d'Asfeld | Asfeld | U13 D2, U15 D2, U16 interdistrict, U18 D1 | https://www.sportcorico.com/clubs/ams-d-asfeld |
| 19 | AM.S Tagnon | Tagnon | U13 D2 | https://www.sportcorico.com/clubs/ams-tagnon |
| 20 | OCPAM | Prix-lès-Mézières | U13 M3, poule D2 A, phase 1 | https://scorenco.com/football/clubs/as-prix-les-mezieres-2k6z/3-u13-bjjz |

## Références institutionnelles

1. **District des Ardennes de Football — Compétitions : organisation & calendrier général, publié le 16 juillet 2026**  
   https://districtfoot08.fff.fr/simple/competitions-organisation-calendrier-general/  
   Confirme l'organisation des compétitions seniors et jeunes 2026-2027, les engagements U13/U15/U18, les féminines, les vétérans et les groupes de première phase.

2. **Championnat U13 Scierie Collet — groupes de première phase 2026-2027**  
   https://www.sportcorico.com/championnat/ardennes-u13-scierie-collet  
   Six poules et 63 équipes. Les 20 clubs du vivier figurent dans les groupes D1, D2 A/B ou D3 A/B/C.

3. **OCPAM — fiche club et équipe U13 M3**  
   https://scorenco.com/football/clubs/as-prix-les-mezieres-2k6z/3-u13-bjjz  
   La fiche confirme l'équipe U13 M3 engagée dans la poule D2 A et l'adresse de référence « Mairie, 08000 Prix-lès-Mézières ».

4. **District des Ardennes — Campagne d'engagements 2026-2027, publiée le 16 juin 2026**  
   https://districtfoot08.fff.fr/simple/page/5/  
   Confirme l'ouverture des engagements seniors, U13/U15/U18 et féminins pour la saison 2026-2027.

5. **District des Ardennes — Répertoire des compétitions**  
   https://districtfoot08.fff.fr/competitions/  
   Point d'entrée institutionnel pour les calendriers, résultats et classements.

6. **TheFootData — District des Ardennes, clubs et communes**  
   https://thefootdata.com/en/districts/ardennes  
   Répertoire secondaire pour contrôler l'existence des clubs et leur commune de référence.

7. **Ville de Rethel — Rethel Sportif Football**  
   https://villederethel.fr/directory/foot-rethel/  
   Source municipale de localisation et de présentation du club.

8. **Ville de Mouzon — associations**  
   https://www.mouzon.fr/vivre-a-mouzon/associations/  
   Source municipale pour l'AS de Mouzon et son offre de football.

## Règles d'utilisation dans le jeu

- Les 20 clubs constituent le vivier du département 08 ; leur présence n'est pas une garantie de place, de détection, de contrat ou de temps de jeu.
- US Machault n'est pas retenu dans le vivier de 20 clubs : le club retenu est OCPAM, structure issue de la fusion de 2024 entre l'AS Prix-lès-Mézières et l'OCNA. OCPAM est confirmé par son site officiel et son équipe U13 M3 2026-2027 ; sa commune footballistique de référence est Prix-lès-Mézières.
- Les clubs disposent de niveaux différents : certains proposent une filière régionale ou interdistrict, d'autres un parcours départemental de proximité.
- Les ententes et les regroupements territoriaux restent identifiés sous leur dénomination réelle ; ils ne sont pas comptés comme des clubs supplémentaires.
- L'AS de Mouzon propose une pratique baby-foot annoncée dès 3 ans ; son seuil minimum vérifié est conservé. OCPAM documente une école de football U6-U13 ; son seuil minimum vérifié est de 6 ans. Les autres clubs gardent le seuil général de 5 ans faute de preuve explicite d'un autre âge d'accueil. Aucun maximum de 18 ans non vérifié ne bloque l'accès aux équipes seniors.
- Les communes de référence sont ajoutées au répertoire des villes et rattachées au département 08.
- Les transferts doivent respecter les distances, le niveau sportif, les catégories et les possibilités d'accueil réelles.

## Contrôles avant validation

- [x] 20 clubs exactement, noms uniques.
- [x] Chaque club possède une source d'existence/activité et une source de localisation.
- [x] Chaque club est rattaché à une commune ardennaise.
- [x] Les 20 communes figurent dans le répertoire des villes avec la région Ardennes.
- [x] Les niveaux 2026-2027 sont distingués des informations historiques.
- [x] Les catégories non documentées ne bloquent pas arbitrairement l'accès au vivier.
- [x] Seuls les seuils minimums documentés sont imposés : 3 ans pour l'AS de Mouzon et 6 ans pour OCPAM ; aucun maximum de 18 ans non vérifié n'est appliqué.
- [x] Test navigateur sur la branche de travail réussi (PR #101, run 53011092693).
- [x] Tests navigateur sur `main` réussis (run 53011130870).
- [x] PR #99 (vivier) et PR #101 (seuils d'âge) fusionnées.
- [x] Déploiement GitHub Pages réussi (run 53011130962).
- [x] Test navigateur du site réellement publié réussi (run 53011177137).

**Statut final : département 08 validé, intégré au jeu et vérifié sur le site publié.**
