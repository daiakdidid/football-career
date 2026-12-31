# Département 12 — Aveyron : audit de 20 clubs autonomes 2026-2027

**État : intégré sur la branche d'audit ; non validé avant réussite des tests, fusion et contrôle du site publié.**

## Méthode

L'ancienne intégration de la PR #50 proposait 20 entrées, mais plusieurs étaient des groupements ou ententes (Montbazens-Rignac, Rieupeyroux-Salvetat, Espoir Foot 88, Comtal, Espalion-Bozouls et Réquista/Pareloup). Elle a également été supprimée lors d'une réorganisation ultérieure des données d'Occitanie.

La présente restauration retient **20 clubs autonomes** figurant dans les poules officielles U13 du District Aveyron, phase 1 de la saison 2026-2027. Les groupements sont exclus du décompte. Les implantations sont recoupées avec les fiches de club et le répertoire du District Aveyron sur TheFootData, source secondaire qui expose notamment l'adresse, le numéro d'affiliation et les équipes engagées.

Le vivier représente **20 clubs dans 19 communes** : Rodez Aveyron Football et Onet Le Château Football sont deux clubs distincts implantés à Onet-le-Château. Ce doublon géographique est volontaire et ne correspond pas à un doublon de club.

Les catégories jeunes sont documentaires et ne bloquent pas automatiquement l'accès au vivier lorsqu'une preuve d'âge précise manque. Aucun seuil minimum ou maximum non vérifié n'est ajouté.

## Les 20 clubs retenus

| # | Nom dans le jeu | Commune de référence | Activité 2026-2027 | Repère U13 officiel |
|---:|---|---|---|---|
| 1 | St. Villefranchois | Villefranche-de-Rouergue | Seniors D2/D5 · U17 D2 · U15 D2 | U13 1, 2 et 3 |
| 2 | S.O. Millavois | Millau | Seniors R3/D2/D4 · équipes jeunes et féminines | U13 1, 2 et 3 |
| 3 | Rodez Aveyron Football | Onet-le-Château | Seniors Ligue 2/N2/R2 · U19, U17, U15 | U13 1 et 2 |
| 4 | Onet Le Château Football | Onet-le-Château | Seniors N2/R2/D1 · U19, U17, U15 | U13 1, 2, 3 et 4 |
| 5 | Luc Primaube FC | Luc-la-Primaube | Seniors R3/D1/D3/D5 · équipes jeunes | U13 1, 2 et 3 |
| 6 | FC Monastérien | Le Monastère | Seniors R3/D2 · féminines D2 | U13 1 et 2 |
| 7 | Druelle FC | Druelle-Balsac | Seniors R3/D2/D3 · féminines R1 | U13 1, 2 et 3 |
| 8 | ES Combes | Aubin | Seniors D2/D3/D5 | U13 1 et 2 |
| 9 | Ouest Aveyron Football | Villeneuve | Seniors R3/D2 · équipes jeunes | U13 1 |
| 10 | AS Olemps | Olemps | Seniors R3/D3/D5 · féminines | U13 1 ; équipe 2 retirée |
| 11 | AS Saint-Geniez-d'Olt | Saint-Geniez-d'Olt-et-d'Aubrac | Seniors D1/D4 · féminines D2 | U13 1 |
| 12 | AS Aguessac | Aguessac | Seniors D1/D3/D5 · équipes jeunes | U13 1 |
| 13 | St. St Affricain | Saint-Affrique | Seniors D1/D2/D3 · équipes jeunes | U13 1 et 2 |
| 14 | ASC Mahorais | Rodez | Seniors D2/D4 · football d'animation | U13 1 |
| 15 | US Bas Rouergue | La Fouillade | Seniors D1/D3/D5 | U13 1 |
| 16 | FC Naucellois | Naucelle | Seniors D2/D4/D5 · équipes jeunes | U13 1 |
| 17 | JS Rance et Rougier | Belmont-sur-Rance | Seniors D2/D4 · équipes jeunes | U13 1 |
| 18 | FC Sources de l'Aveyron | Sévérac-d'Aveyron | Seniors R3/D2/D5 · féminines D1/D2 | U13 1 et 2 |
| 19 | Foot Rouergue | Savignac | Seniors D3/D4 · féminines D1 | U13 1 |
| 20 | US Rives du Lot | Saint-Parthem | U17 D1 · U15 D1 · U13 D2 | U13 1 |

## Vérifications et exclusions

- Les 20 noms du vivier sont distincts et apparaissent comme clubs autonomes dans le répertoire du District.
- Les clubs Rodez Aveyron Football et Onet Le Château Football ont des fiches et affiliations distinctes, même s'ils sont implantés dans la même commune.
- Les groupements Montbazens-Rignac, Rieupeyroux-Salvetat, Espoir Foot 88, Comtal, Espalion-Bozouls et Réquista/Pareloup ne sont pas comptés comme clubs autonomes.
- L'équipe Olemps 2 est signalée comme retirée dans le document U13 ; Olemps 1 demeure engagée.
- Les communes administratives actuelles sont utilisées lorsque le nom de la localité sportive est plus ancien : Druelle-Balsac et Saint-Geniez-d'Olt-et-d'Aubrac.

## Références principales

1. **District Aveyron Football — poules U13 D1, D2, D3 et D4, phase 1, saison 2026-2027.** Document officiel du District ; il répertorie les équipes U13 citées dans le tableau et permet d'écarter les ententes/groupements :  
   https://aveyron.fff.fr/wp-content/uploads/sites/68/2026/09/U13-POULES-D1-D2-D3-D4-Phase-1-2026-27-4.pdf

2. **TheFootData — District Aveyron Football.** Répertoire secondaire de 96 clubs, dont 88 engagés cette saison ou la précédente, avec communes et liens vers les fiches individuelles :  
   https://thefootdata.com/en/districts/aveyron

3. **Fiches individuelles TheFootData.** Chaque fiche utilisée dans `game-data.js` expose l'adresse, le numéro d'affiliation et les équipes de la saison 2026-2027. Les fiches sont enregistrées individuellement dans `locationSource`, `currentActivitySource`, `clubProfileSource` et `source` pour chaque club.

## Contrôles de validation

- [x] 20 clubs autonomes distincts.
- [x] 19 communes de référence distinctes ; deux clubs différents à Onet-le-Château.
- [x] 20 clubs dotés d'une source de localisation et d'une source d'activité.
- [x] Les groupements historiques sont exclus du décompte.
- [x] Les seuils d'âge non vérifiés ne bloquent pas l'accès au vivier.
- [ ] Tests navigateur sur la branche concluants.
- [ ] Fusion dans `main`.
- [ ] Déploiement GitHub Pages et test du site publié concluants.

**Statut final : audit en cours. Ne pas passer au département 13 avant validation complète.**
