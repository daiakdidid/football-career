# Département 08 — Ardennes : audit du vivier de 20 clubs 2026-2027

**État : audit technique et documentaire en cours — non validé pour publication.**  
**Branche :** `audit/ardennes-08-twenty-clubs-2026-27`  
**Périmètre :** les 20 clubs ardennais déjà présents dans `game-data.js`, avec contrôle des communes, des sources et de leur intégration dans le répertoire des villes.

## Méthode et niveau de preuve

La sélection est constituée de 20 clubs ou associations footballistiques réels situés dans les Ardennes. Les sources sont classées selon leur portée :

- Les pages du District des Ardennes et ses documents de saison établissent le cadre officiel des compétitions, les engagements et les activités de clubs explicitement nommés.
- Les pages officielles de clubs et de communes servent à contrôler l'identité, le siège ou l'implantation locale lorsqu'elles sont disponibles.
- Les référentiels secondaires issus des données FFF (TheFootData, SportCorico et Mon Petit Club) complètent l'identification des clubs, les communes et les équipes recensées pour 2026-2027. Ils restent identifiés comme sources secondaires.
- Une équipe U13, U15 ou U18 documentée ne prouve pas automatiquement l'accueil de tous les âges ni l'existence d'une place disponible. Les données de catégories sont informatives ; les règles générales de réalisme du jeu demeurent applicables.

Le District des Ardennes a publié le 16 juillet 2026 l'organisation et les groupes seniors/jeunes de la saison 2026-2027. Sa campagne d'engagements couvre notamment les U13, U15 et U18. Le District publie aussi des éléments nominatifs d'activité U11 en 2025-2026 et des activités éducatives PEF, ce qui permet de recouper plusieurs clubs de la sélection.

## Les 20 clubs retenus

| # | Nom affiché dans le jeu | Commune de référence | Repère d'activité / contrôle | Source de localisation |
|---:|---|---|---|---|
| 1 | AS Tournes Renwez Mazures Arreux Montcornet | Renwez | U13 D1, U15 D1, U17 R2/D1 et U19 D1 (référentiel 2026-2027) | [Mairie des Mazures — ASTRM](https://www.lesmazures.fr/annuaire/associations-sportives/astrm-as-tournes-renwez-les-mazures-arreux-montcornet.html) |
| 2 | Joyeuse de Warcq | Warcq | U13 D1 et U15 D1 (référentiel 2026-2027) | [TheFootData](https://thefootdata.com/clubs/joyeuse-de-warcq?equipe=6332-U13-1&saison=2026) |
| 3 | CA Villers-Semeuse | Villers-Semeuse | U13 D1, U15 R1/R2 et U19 D1 (référentiel 2026-2027) | [TheFootData](https://thefootdata.com/clubs/ca-villers-semeuse?equipe=12423-U13-1&saison=2026) |
| 4 | CS Sedan Ardennes | Sedan | U13 D1, U15 R1, U17 R1, U20 R1 et seniors R1 ; club actif et académie | [Site officiel](https://cs-sedan.fr/) |
| 5 | ENT.S Charleville | Charleville-Mézières | U13 D1/D2, U14/U16 interdistrict et U18 (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/ents-charleville) |
| 6 | US Flize | Flize | U13 district, U14/U15, U16 interdistrict et U18 (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/us-flize) |
| 7 | FC Bogny-sur-Meuse | Bogny-sur-Meuse | U13 D1/D2/D3, U15 R2/D2 et U18 (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/fc-bogny-smeuse) |
| 8 | AS Bourg Rocroi | Rocroi | U13 D1/D2/D3, U15 D2 et U18 D1 (référentiel 2026-2027) | [Mon Petit Club](https://monpetitclub.fr/clubs/as-bourg-rocroi-23031/) |
| 9 | FC de Haybes | Haybes | U13 D2, U14 D1 et U18 ; également nommé dans les actions PEF du District | [SportCorico](https://www.sportcorico.com/clubs/fc-de-haybes) |
| 10 | Rethel Sportif Football | Rethel | U13 D1 et autres équipes jeunes ; contrôle municipal de l'association et de l'accueil | [Ville de Rethel](https://villederethel.fr/directory/foot-rethel/) |
| 11 | AS de Mouzon | Mouzon | U13 D3 ; baby-foot annoncé dès 3 ans par la commune | [Ville de Mouzon](https://www.mouzon.fr/vivre-a-mouzon/associations/) |
| 12 | US Bazeilles | Bazeilles | U13 D1/D2, U14 régional, U16 R2 et U18 R2/D1 (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/bazeilles-us) |
| 13 | US Les Ayvelles | Les Ayvelles | U13 D1/D2, U15, U16 et U18 R2 (référentiel 2026-2027) | [Mon Petit Club](https://monpetitclub.fr/clubs/us-les-ayvelles-17768/) |
| 14 | ES Juniville | Juniville | U13 D3, U15 D1/D2 et U18 D2 (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/et-s-de-juniville?season=2026-2027) |
| 15 | RC Nouzonville | Nouzonville | U13 D3 et U14 district (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/rc-nouzonville) |
| 16 | Liart/Signy L'Abbaye FC | Signy-l'Abbaye | U13 D3 et U15 district (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/liartsigny-l-abbaye-f-c) |
| 17 | Qui Vive Douzy | Pure | Seniors D2/D4, seniors féminines D1, U13 D2/D3, U15 D1/D2 et U16 interdistrict | [Mairie de Douzy](https://www.douzy.fr/directory/entry/qui-vive-douzy) |
| 18 | AM.S d'Asfeld | Asfeld | U13 D2, U15 D2, U16 interdistrict et U18 D1 (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/ams-d-asfeld) |
| 19 | AM.S Tagnon | Tagnon | U13 D2 (référentiel 2026-2027) | [SportCorico](https://www.sportcorico.com/clubs/ams-tagnon) |
| 20 | US Machault | Machault | Seniors D3/D4 et seniors féminines D1 ; activité football 2026-2027 | [SportCorico](https://www.sportcorico.com/clubs/us-machault) |

## Références institutionnelles

1. **District des Ardennes — Compétitions : organisation et calendrier général, 16 juillet 2026.** La publication renvoie aux groupes seniors et jeunes 2026-2027 et aux règlements de compétition :  
   https://districtfoot08.fff.fr/simple/page/5/

2. **District des Ardennes — Campagne d'engagements 2026-2027, 16 juin 2026.** Le District ouvre les engagements seniors, U13, U15 et U18 et distingue les engagements officiels des pré-engagements :  
   https://districtfoot08.fff.fr/simple/page/5/

3. **District des Ardennes — Graine de Footballeur / Footballeuse U11, liste des qualifiés publiée le 10 avril 2026.** La publication cite notamment Asfeld, Bazeilles, Bogny-sur-Meuse, Bourg-Rocroi, Charleville, Flize, Juniville, Les Ayvelles, Rethel, Sedan et Villers-Semeuse :  
   https://districtfoot08.fff.fr/simple/page/5/

4. **District des Ardennes — Clubs engagés dans les actions éducatives PEF.** Le District cite notamment Bourg Rocroi, FC Bogny, FC Haybes, Liart/Signy, US Les Ayvelles, US Flize, US Bazeilles et AS Mouzon :  
   https://districtfoot08.fff.fr/simple/page/14/

5. **District des Ardennes — PV Comité Directeur n°10.** Le document donne un repère institutionnel sur le tissu associatif du District et indique 67 clubs bénéficiaires d'une aide fédérale :  
   https://districtfoot08.fff.fr/wp-content/uploads/sites/57/bsk-pdf-manager/2c8c0ba5a92d7198794baf979cdb714c.pdf

6. **TheFootData — District des Ardennes.** Répertoire secondaire de contrôle des clubs et communes, avec 117 clubs recensés, dont 102 engagés cette saison ou la précédente :  
   https://thefootdata.com/en/districts/ardennes

## Points de vigilance

- **CS Sedan Ardennes :** ne pas confondre la liquidation de l'ancienne société sportive en 2023 avec la disparition de l'association footballistique. Le club actuel est actif en Régional 1 en 2026-2027, avec équipes jeunes et académie ; le site officiel documente son activité et ses inscriptions.
- **Qui Vive Douzy :** le siège/contact est à Pure (08110), tandis que les terrains sont à Douzy. Le jeu conserve Pure comme commune de référence administrative et ne prétend pas que tous les entraînements ont lieu dans cette commune.
- **AS Tournes Renwez Mazures Arreux Montcornet :** il s'agit d'une structure intercommunale ; Renwez est conservée comme commune de référence, et non comme affirmation que tous les terrains se trouvent à Renwez.
- Les sources secondaires de compétition ne remplacent pas une preuve d'adresse officielle. Les champs `locationSource` et `source` sont conservés séparément dans les fiches du jeu.
- Les limites d'âge génériques et les catégories renseignées ne doivent pas être interprétées comme une promesse de place ou d'inscription individuelle.

## Contrôles de validation

- [x] 20 noms distincts présents dans le vivier.
- [x] 20 communes de référence contrôlées et rattachées au département 08.
- [x] Chaque fiche comporte un nom de référence, une source de localisation et une source documentaire.
- [x] Les 20 communes sont ajoutées au répertoire des villes françaises avec le département « Ardennes ».
- [ ] Tests navigateur sur la branche de travail concluants.
- [ ] Tests navigateur sur `main` concluants après fusion.
- [ ] Déploiement GitHub Pages confirmé.
- [ ] Test navigateur du site publié concluant.

**Statut : audit en cours. Ne pas passer au département 09 avant validation des tests et de la publication.**
