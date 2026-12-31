# Département 24 — Dordogne : audit du vivier de 20 clubs 2026-2027

**État : base validée, fusionnée et publiée le 31 décembre 2026 ; deux corrections géographiques sont en cours dans la PR #153.**  
**PR de données :** [#150](https://github.com/daiakdidid/football-career/pull/150), fusionnée dans `main` (commit `c4bd9a48c1b628c77a0e5387e7abc7046b5cb1c0`).

**Périmètre :** 20 associations de football distinctes dans 19 communes. Deux clubs différents sont implantés à Bergerac : Bergerac Périgord FC et U.S. La Catte. Ils disposent de fiches et numéros d'affiliation distincts et sont engagés séparément en Régional 3 en 2026-2027.

## Méthode et preuves

La sélection privilégie des associations autonomes disposant d'équipes seniors engagées pendant la saison 2026-2027. Les 20 fiches individuelles TheFootData recoupent les communes, les numéros d'affiliation et les divisions seniors réellement jouées. Le District Dordogne-Périgord publie la liste officielle des sites des clubs, le calendrier général de la saison 2026-2027 et le règlement particulier qui définit les championnats seniors D1 à D4.

Le précédent jeu comptait le Groupement Jeunesse Périgord Blanc parmi les 20 entrées. Ce groupement de jeunes n'est pas retenu comme association autonome. Il est remplacé par le Football Club Saint-Geniès, qui dispose de deux équipes seniors en Départemental 3 et Départemental 4. Périgueux Foot est rattaché à Marsac-sur-l'Isle : l'annuaire officiel de la Ville de Périgueux donne l'adresse « 19 Avenue du parc, 24430 Marsac sur l'isle » et les terrains principaux de Saltgourde sont également à Marsac. Le nom « Périgueux » utilisé par le club et dans certains annuaires ne remplace pas la commune de son adresse. Sanilhacois SA est rattaché à Sanilhac, commune nouvelle depuis 2017 ; Notre-Dame-de-Sanilhac est désormais une commune déléguée au sein de Sanilhac.

Sources principales :
- District Dordogne-Périgord, répertoire officiel des sites des clubs : https://dordogne-perigord.fff.fr/les-sites-des-clubs-du-district/
- District Dordogne-Périgord, calendrier général des compétitions seniors 2026-2027 : https://dordogne-perigord.fff.fr/wp-content/uploads/sites/22/bsk-pdf-manager/0005d4cfee24290c28b7b6592a27e428.pdf
- District Dordogne-Périgord, règlement particulier 2026-2027 (formats D1 à D4) : https://districtfoot24.fr/wp-content/uploads/2026/10/Reglements-Particuliers-du-District-saison-2026-2027.pdf
- TheFootData, District Foot Dordogne-Périgord : 113 clubs recensés, dont 110 engagés cette saison ou la précédente : https://thefootdata.com/en/districts/foot-dordogne-perigord?type=coupes
- Ville de Périgueux, annuaire officiel de Périgueux Foot, adresse à Marsac-sur-l'Isle : https://perigueux.fr/perigueux-au-quotidien/lannuaire-des-associations/perigueux-foot.html
- INSEE, commune nouvelle de Sanilhac (24312), créée le 1er janvier 2017 : https://www.insee.fr/fr/metadonnees/geographie/commune/24312-sanilhac

## Les 20 clubs retenus

| # | Club affiché dans le jeu | Commune de référence | Niveau senior 2026-2027 | Fiche de contrôle |
|---:|---|---|---|---|
| 1 | BERGERAC PERIGORD FC | Bergerac | R3 / D3 | https://thefootdata.com/en/clubs/bergerac-perigord-fc |
| 2 | BERGERAC LA CATTE | Bergerac | R3 / D2 | https://thefootdata.com/en/clubs/us-la-catte |
| 3 | BOULAZAC ES | Boulazac Isle Manoire | R1 / D1 | https://thefootdata.com/en/clubs/ets-boulazac |
| 4 | CHAMPCEVINEL AS | Champcevinel | D1 / D3 / D4 | https://thefootdata.com/en/clubs/as-champcevinel |
| 5 | COULOUNIEIX CHAMIERS | Coulounieix-Chamiers | D1 / D2 | https://thefootdata.com/en/clubs/co-coulounieix-chamiers |
| 6 | COURSAC FOOT AS | Coursac | D3 / D4 | https://thefootdata.com/en/clubs/as-coursac-foot |
| 7 | EXCIDEUIL ST MEDARD | Excideuil | D2 / D3 | https://thefootdata.com/en/clubs/fc-excideuil-st-medard |
| 8 | FAUX FC | Faux | D1 / D3 | https://thefootdata.com/en/clubs/fc-de-faux |
| 9 | LIMEUIL FC | Limeuil | D1 / D3 / D4 | https://thefootdata.com/en/clubs/fc-de-limeuil |
| 10 | PERIGUEUX FOOT | Marsac-sur-l'Isle | R3 / D3 | https://thefootdata.com/en/clubs/perigueux-f |
| 11 | MONTPON MENESPLET FC | Montpon-Ménestérol | R3 / D1 / D4 | https://thefootdata.com/en/clubs/montpon-menesplet-f-c |
| 12 | MUSSIDAN ST MEDARD | Mussidan | D1 / D3 / D4 | https://thefootdata.com/en/clubs/us-mussidan-st-medard |
| 13 | NONTRON ST PARDOUX | Nontron | D1 / D3 | https://thefootdata.com/en/clubs/as-nontron-saint-pardoux |
| 14 | SANILHACOIS SA | Sanilhac | R3 / D3 | https://thefootdata.com/en/clubs/spa-sanilhacois |
| 15 | PRIGONRIEUX FC | Prigonrieux | R2 / D1 / D3 | https://thefootdata.com/en/clubs/prigonrieux-fc |
| 16 | RIBERACOIS CA | Ribérac | R3 / D2 / D3 | https://thefootdata.com/en/clubs/ca-riberacois |
| 17 | SARLAT MARCILLAC FC | Sarlat-la-Canéda | R2 / D1 / D3 | https://thefootdata.com/en/clubs/fc-sarlat-marcillac |
| 18 | TOCANE ST APRE US | Tocane-Saint-Apre | D2 / D3 | https://thefootdata.com/en/clubs/us-tocane-st-apre |
| 19 | TRELISSAC APFC | Trélissac | National 2 / R2 | https://thefootdata.com/en/clubs/trelissac-antonne-perigord-fc |
| 20 | FC SAINT GENIES | Saint-Geniès | D3 / D4 | https://thefootdata.com/en/clubs/football-club-saint-genies |

## Règles d'âge et réalisme

Les divisions seniors attestent une activité réelle en 2026-2027 ; elles ne limitent pas l'accès aux équipes de jeunes. Les anciennes bornes génériques `minAge: 11` et `maxAge: 13` ont été supprimées. Les preuves de compétition restent documentaires et ne bloquent pas le vivier. Les règles générales du jeu et les limites d'âge explicitement vérifiées ailleurs continuent de s'appliquer.

Les deux clubs de Bergerac sont conservés comme deux associations distinctes, avec deux affiliations et deux équipes seniors différentes. Le Groupement Jeunesse Périgord Blanc est exclu du décompte des clubs autonomes.

## Contrôles de validation

- [x] 20 noms de clubs distincts et 20 fiches individuelles contrôlées.
- [x] 19 communes de référence, avec deux associations distinctes à Bergerac.
- [x] Rattachement explicite des 19 lieux au département `24`.
- [x] Répertoire géographique aligné sur les communes de rattachement ; Marsac-sur-l'Isle est utilisé pour Périgueux Foot, Sanilhac remplace l'ancienne commune déléguée Notre-Dame-de-Sanilhac, et Boulazac Isle Manoire est utilisé comme nom communal.
- [x] Groupement Jeunesse Périgord Blanc exclu et remplacé par un club senior autonome.
- [x] Périgueux Foot rattaché à Marsac-sur-l'Isle selon l'annuaire officiel municipal ; Sanilhacois SA rattaché à la commune actuelle de Sanilhac selon l'INSEE.
- [x] Sources officielles du District et fiches individuelles de compétition 2026-2027 enregistrées.
- [x] Suppression des bornes d'âge U13 génériques non justifiées.
- [x] Test navigateur sur la branche réussi (run 53029952756).
- [x] Fusion dans `main` (PR #150).
- [x] Tests navigateur sur `main` réussis (run 53030053052).
- [x] Déploiement GitHub Pages réussi (run 53030053091).
- [x] Test navigateur du site réellement publié réussi (run 53030098321).

**Statut final : base du département 24 validée et publiée ; les deux corrections géographiques attendent la validation finale de la PR #153.**
