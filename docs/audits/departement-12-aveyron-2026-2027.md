# Département 12 — Aveyron : audit du vivier de 20 clubs 2026-2027

**État : audit en cours — non validé tant que les tests de branche, la fusion et le contrôle du site publié ne sont pas concluants.**  
**Périmètre :** 20 fiches de clubs autonomes dans `game-data.js`, réparties dans 20 communes de référence du département 12.

## Constat initial et corrections

L'ancienne intégration issue de la PR #50 comportait 20 entrées pour seulement 19 communes. Elle utilisait aussi plusieurs libellés de groupements de jeunes comme s'il s'agissait de clubs autonomes : Espoir Foot 88 Grpt, Espalion/Bozouls, Montbazens Rignac Grpt et Comtal Grpt. Le contrôle de la version actuelle de `main` a par ailleurs révélé la disparition d'une fiche de club.

La présente révision :
- remplace ces libellés de groupements par les clubs autonomes correspondants : **Espoir Football Club 88**, **US Espalionnaise**, **US Montbazens Rignac** et **FC Comtal** ;
- retient **Et.S. Combes** comme club de la commune d'Aubin et retire le doublon de commune JS Bassin Aveyron du vivier de 20 ;
- ajoute **FC Naucellois** à Naucelle pour obtenir 20 communes distinctes ;
- distingue les parcours jeunes mutualisés des clubs autonomes lorsqu'ils existent.

Le cas de **Rodez Aveyron Football** est traité séparément : le profil de club TheFootData indique le Domaine de Vabre à Onet-le-Château, tandis que le stade résident Paul-Lignon est situé dans le centre de Rodez. Pour les déplacements du jeu, la commune de référence retenue est celle du stade principal, Rodez ; la fiche conserve explicitement cette distinction.

## Les 20 clubs retenus

| # | Nom dans le jeu | Commune de référence | N° d'affiliation | Activité documentée en 2026-2027 | Fiche de club |
|---:|---|---|---|---|
| 1 | AS d'Aguessac | Aguessac | 518154 | Seniors D1/D3/D5 ; U17 D2, U15 D2, U13 D4 et U11 D1 | [A.S. D'Aguessac](https://thefootdata.com/en/clubs/as-daguessac) |
| 2 | Et.S. Combes | Aubin | 506037 | Seniors D2/D3/D5 ; U13 D2, U17 D2, U15 D2 et U11 | [Et.S. Combes](https://thefootdata.com/en/clubs/ets-combes) |
| 3 | Espoir Football Club 88 | Baraqueville | 552063 | Seniors R3/D2/D4 ; féminines D1 et U11 ; U13 via le groupement Espoir Foot 88, structure distincte | [Espoir Football Club 88](https://thefootdata.com/en/clubs/espoir-football-club-88) |
| 4 | Druelle FC | Druelle-Balsac | 531494 | Seniors R3/D2/D3 ; féminines R1 ; U13 D1 | [Druelle F.C.](https://thefootdata.com/en/clubs/druelle-f-c) |
| 5 | US Espalionnaise | Espalion | 506080 | Seniors D1/D3 ; U15 D2 ; parcours U13 via le groupement Espalion/Bozouls | [U.S. Espalionnaise](https://thefootdata.com/en/clubs/us-espalionnaise) |
| 6 | FC Monasterien | Le Monastère | 524089 | Seniors R3/D2 ; féminines D2 ; U13 D1 selon le calendrier officiel du District | [F.C. Monasterien](https://thefootdata.com/en/clubs/fc-monasterien) |
| 7 | Luc Primaube FC | Luc-la-Primaube | 544843 | Seniors R3/D1/D3/D5 ; U13 D1/D2 | [Luc Primaube F.C.](https://thefootdata.com/en/clubs/luc-primaube-fc) |
| 8 | SO Millavois | Millau | 503091 | Seniors R3/D2/D4 ; U13 D1/D2 et autres équipes jeunes | [S.O. Millavois](https://thefootdata.com/en/clubs/so-millavois) |
| 9 | AS Olemps | Olemps | 520605 | Seniors R3/D3/D5 ; U13 D2 selon le calendrier officiel du District | [A.S. Olemps](https://thefootdata.com/en/clubs/as-olemps) |
| 10 | Onet Le Chateau Football | Onet-le-Château | 525743 | Seniors National 2/R2/D1 ; U13 D1/D2 et équipes U15/U17 | [Onet Le Chateau Football](https://thefootdata.com/en/clubs/onet-le-chateau-football) |
| 11 | US Requistanaise | Réquista | 505910 | Seniors D1/D2/D3 ; parcours jeune U13 mutualisé Réquista/Pareloup | [U.S. Requistanaise](https://thefootdata.com/en/clubs/us-requistanaise) |
| 12 | Foot Segala Rieupeyroux Salvetat | Rieupeyroux | 549427 | Seniors D1/D3 ; féminines D1 ; U13 D1 | [Foot Segala Rieupeyroux Salvetat](https://thefootdata.com/en/clubs/foot-segala-rieupeyroux-salvetat) |
| 13 | US Montbazens Rignac | Rignac | 561143 | Seniors R3/D2/D3 ; parcours jeunes mutualisé distinct | [Union Sportive Montbazens Rignac](https://thefootdata.com/en/clubs/union-sportive-montbazens-rignac) |
| 14 | Rodez Aveyron Football | Rodez | 505909 | Ligue 2/N2/R2 ; féminines D3/R1 ; U13 D1 et formation U15 à U19 | [Rodez Aveyron Football](https://thefootdata.com/en/clubs/rodez-aveyron-f) |
| 15 | St. St Affricain | Saint-Affrique | 503171 | Seniors D1/D2/D3 ; U13 D1/D3 et autres équipes jeunes | [St. St Affricain](https://thefootdata.com/en/clubs/st-st-affricain) |
| 16 | AS de St Geniez d'Olt | Saint-Geniez-d'Olt-et-d'Aubrac | 520604 | Seniors D1/D4 ; féminines D2 ; U13 D2 | [A.S. De St Geniez D'Olt](https://thefootdata.com/en/clubs/as-de-st-geniez-dolt) |
| 17 | FC Comtal | Sébazac-Concourès | 564342 | Seniors D4 ; équipes U15/U17/U18/U19 ; pas d'U13 actuel confirmé | [Fc Comtal](https://thefootdata.com/en/clubs/fc-comtal) |
| 18 | St. Villefranchois | Villefranche-de-Rouergue | 512748 | Seniors D2/D5 ; U13 D1/D3 et autres équipes jeunes | [St. Villefranchois](https://thefootdata.com/en/clubs/st-villefranchois) |
| 19 | Ouest Aveyron Football | Villeneuve | 560830 | Seniors R3/D2 ; U13 D2/D4 et autres équipes jeunes | [Ouest Aveyron Football](https://thefootdata.com/en/clubs/ouest-aveyron-football) |
| 20 | FC Naucellois | Naucelle | 506103 | Seniors D2/D4/D5 ; U13 D3 et autres équipes jeunes | [F.C. Naucellois](https://thefootdata.com/en/clubs/fc-naucellois) |

## Références officielles et secondaires

1. **District Aveyron Football — Composition des poules seniors 2026-2027**, publication du 29 juillet 2026.  
   [Page officielle du District](https://aveyron.fff.fr/simple/composition-des-poules-seniors/)  
   Les tableaux publiés couvrent les championnats seniors départementaux D1 à D4. Ils confirment l'engagement de plusieurs clubs du vivier, notamment Aguessac, Combes, Espoir FC 88, Druelle, Espalion, Luc Primaube, Millau, Olemps, Onet, Réquista, Rieupeyroux, Montbazens Rignac, Saint-Affrique, Saint-Geniez, Villefranche et Naucelle.

2. **District Aveyron Football — U13 D1 à D4, phase 1, saison 2026-2027.**  
   [PDF officiel](https://aveyron.fff.fr/wp-content/uploads/sites/68/2026/09/U13-POULES-D1-D2-D3-D4-Phase-1-2026-27-4.pdf)  
   Le document liste les équipes engagées en U13 D1 à D4. Il identifie également les groupements de jeunes (par exemple Espoir Foot 88 Grpt, Espalion/Bozouls, Montbazens Rignac Grpt, Comtal Grpt ou Réquista/Pareloup) ; ces groupements sont conservés comme parcours jeunes distincts et ne sont pas comptés comme clubs autonomes supplémentaires.

3. **TheFootData — District Aveyron, saison 2026-2027.**  
   [Répertoire des clubs et communes](https://thefootdata.com/en/districts/aveyron)  
   Référentiel secondaire recensant les clubs affiliés au District Aveyron, avec commune, numéro d'affiliation, équipes et compétitions. Les fiches individuelles du tableau sont utilisées pour recouper les dénominations, l'implantation et l'activité de la saison. Ce référentiel n'est pas présenté comme une publication officielle du District.

4. **INSEE — Commune de Saint Geniez d'Olt et d'Aubrac (code 12224).** L'ancienne commune de Saint-Geniez-d'Olt est devenue une commune déléguée au sein de la commune nouvelle le 1er janvier 2016 ; la base du jeu utilise le nom officiel actuel.
   https://www.insee.fr/fr/metadonnees/geographie/commune/12224-saint-geniez-dolt-et-daubrac

5. **Rodez Aveyron Football — Stade Paul-Lignon.**  
   [Page officielle du club](https://rodezaveyronfootball.com/paul-lignon/)  
   Confirme que le Stade Paul-Lignon, stade résident du RAF, est situé au centre de Rodez. La fiche du jeu utilise Rodez comme commune de référence pour le stade principal, et non le Domaine de Vabre à Onet-le-Château.

## Règles d'utilisation dans le jeu

- Les 20 clubs forment le vivier du département 12, avec 20 communes de référence distinctes.
- Les groupements Espoir Foot 88, Espalion/Bozouls, Montbazens Rignac et Comtal ne sont pas comptés comme clubs autonomes ; les fiches du jeu utilisent les clubs indépendants correspondants.
- Pour US Requistanaise, US Montbazens Rignac et US Espalionnaise, les parcours jeunes mutualisés sont documentés séparément et ne sont pas assimilés à des équipes autonomes du club.
- FC Comtal est conservé comme club réel et actif, mais aucune équipe U13 actuelle n'est affirmée dans la fiche.
- Les preuves de catégories jeunes restent informatives et ne bloquent pas arbitrairement l'accès au vivier. Les règles générales d'âge, de niveau, de proximité et de réalisme de carrière continuent de s'appliquer.
- Les transferts doivent tenir compte des distances, du niveau, de l'âge, des performances et des possibilités d'accueil réelles.

## Contrôles à effectuer avant validation

- [x] 20 clubs distincts sélectionnés.
- [x] 20 communes de référence distinctes.
- [x] 20 fiches associées au département 12.
- [x] Les groupements de jeunes ne sont pas comptés comme clubs autonomes.
- [x] Les noms, communes, numéros d'affiliation et activités sont recoupés avec les fiches de club et les documents du District.
- [x] Naucelle ajouté au répertoire géographique.
- [ ] Test navigateur sur la branche de travail.
- [ ] Revue du diff et fusion dans `main`.
- [ ] Déploiement GitHub Pages.
- [ ] Test navigateur du site réellement publié.

**Statut final : non validé — en attente des contrôles automatisés et de la revue.**
