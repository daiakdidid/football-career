# Département 04 — Alpes-de-Haute-Provence : audit du vivier de 20 clubs 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**  
**PR initiale :** https://github.com/daiakdidid/football-career/pull/79 — fusionnée dans `main`.  
**Finalisation du rattachement départemental :** PR #125, fusionnée dans `main` (commit `85fcc2eae4e96e35cf77c476f05f1cb27ab4dac0`).  
**Périmètre :** 20 clubs réels du département 04, référencés dans `game-data.js` ; 19 disposent d'un relevé d'équipe 2026-2027, et le dernier relevé détaillé d'AS Saint-André est 2025-2026.

## Finalisation technique

Les 20 lieux du vivier portent explicitement `departmentNumber: "04"`. Le test navigateur filtre sur ce rattachement, contrôle exactement 20 clubs distincts dans 20 communes et vérifie les 20 entrées du répertoire des villes, les fiches de localisation et les parcours jeunes.

## Méthode de sélection

Le District des Alpes couvre les Alpes-de-Haute-Provence (04) et les Hautes-Alpes (05). Il ne faut donc pas prendre les 43 clubs du District pour 43 clubs du département 04.

Le répertoire du District des Alpes de TheFootData distingue les clubs du District et leur commune. Il indique 43 clubs pour le District (04 et 05), dont 40 avec une participation cette saison ou la précédente, et signale les fiches plus anciennes. Le vivier retient **20 clubs du département 04 avec une activité récente**, en excluant :
- les groupements de jeunes utilisés auparavant comme s'il s'agissait de clubs seniors autonomes ;
- les fiches explicitement marquées « last season » pour 2024-2025 ou plus ancien ;
- les clubs de futsal seuls et les clubs du département 05.

Cette sélection est croisée avec les publications du District des Alpes : composition des groupes jeunes 2026-2027 et procès-verbal d'Assemblée générale. TheFootData est une source secondaire dérivée des données de compétition ; les publications du District restent les références institutionnelles pour les compétitions et les affiliations. Les 20 communes sont les communes indiquées par les fiches individuelles ; elles servent de points d'ancrage dans le jeu, pas nécessairement d'adresse du siège administratif.

## Les 20 clubs retenus

| # | Nom affiché dans le jeu | Dénomination de référence | Commune de référence | Niveau / limite documentée |
|---:|---|---|---|---|
| 1 | CA Digne 04 | C.A. Digne 04 F. | Digne-les-Bains | Senior D1 ; U14/U16 |
| 2 | EP Manosque | Ent. Provençale de Manosque | Manosque | Senior D2 ; U14/U16/U18 |
| 3 | US Moyenne Durance | Union Sportive Moyenne Durance | Château-Arnoux-Saint-Auban | Seniors D1/D3 ; U14/U16/U18 |
| 4 | FC Sisteron | FC de Sisteron | Sisteron | Senior D3 ; U16 |
| 5 | AS Forcalquier | AS Forcalquier | Forcalquier | Senior D1/D2 ; U14/U16/U18 |
| 6 | AFC Sainte-Tulle Pierrevert | Am. F.C. Sainte Tulle Pierrevert | Pierrevert | Senior D1 ; U19/U17/U15/U13 |
| 7 | US VIVO 04 | U.S. Vivo 04 | Villeneuve | Senior D1 ; groupement jeunes distinct |
| 8 | Association SCR Riezois | Association SCR Riezois | Riez | Senior D3 ; U15/U13 |
| 9 | AS Saint-André Alpes Castellane | A.S. St Andre Alpes Castellane | Saint-André-les-Alpes | U15/U13 et futsal ; dernier relevé détaillé 2025-2026 ; limite 18 ans |
| 10 | Barcelonnette FC | Barcelonnette F.C. | Barcelonnette | Senior D2 ; U15/U13 |
| 11 | FC Volonnais | F.C. Volonnais | Volonne | Senior D3 |
| 12 | FC Malijai | F.C. Malijai | Malijai | Senior D2 ; U16 D2 |
| 13 | Oraison Sport | Oraison Sp. | Oraison | Senior D2 |
| 14 | Alliance Sportive Valensole Gréoux | Alliance S. Valensole Greoux | Gréoux-les-Bains | U19/U17/U15/U13 ; senior D1 listé sans match enregistré ; limite 18 ans |
| 15 | US Aiglun F. | U.S. Aiglun F. | Aiglun | Senior D2 |
| 16 | US La Blanche Seyne Les Alpes | U.S. La Blanche Seyne Les Alpes | Seyne | U15 D1/U13 ; pas d'équipe senior 11 ; limite 18 ans |
| 17 | FC Céreste Reillanne | Football Club Céreste Reillanne | Saint-Michel-l'Observatoire | Senior D3 |
| 18 | US Châteauneuf Aubignosc Peipin | U.S. Châteauneuf Aubignosc Peipi | Peipin | Senior D2 |
| 19 | CO St Martinois St Martin Brom | C.O. St Martinois St Martin Brom | Saint-Martin-de-Brômes | Senior D3 |
| 20 | AS Dauphinoise | Association Sportive Dauphin Football | Saint-Maime | Senior D2 |


## Fiches individuelles et vérification des équipes

- **CA Digne 04** — https://thefootdata.com/en/clubs/ca-digne-04-f
- **EP Manosque** — https://thefootdata.com/en/clubs/ent-provencale-de-manosque
- **US Moyenne Durance** — https://thefootdata.com/en/clubs/union-sportive-moyenne-durance
- **FC Sisteron** — https://thefootdata.com/en/clubs/fc-de-sisteron
- **AS Forcalquier** — https://thefootdata.com/en/clubs/as-forcalquier
- **AFC Sainte-Tulle Pierrevert** — https://thefootdata.com/en/clubs/am-fc-sainte-tulle-pierrevert
- **US VIVO 04** — https://thefootdata.com/en/clubs/u-s-vivo-04
- **Association SCR Riezois** — https://thefootdata.com/en/clubs/association-scr-riezois
- **AS Saint-André Alpes Castellane** — https://thefootdata.com/en/clubs/as-st-andre-alpes-castellane
- **Barcelonnette FC** — https://thefootdata.com/en/clubs/barcelonnette-fc
- **FC Volonnais** — https://thefootdata.com/en/clubs/fc-volonnais
- **FC Malijai** — https://thefootdata.com/en/clubs/f-c-malijai
- **Oraison Sport** — https://thefootdata.com/en/clubs/oraison-sp
- **Alliance Sportive Valensole Gréoux** — https://thefootdata.com/en/clubs/alliance-s-valensole-greoux
- **US Aiglun F.** — https://thefootdata.com/en/clubs/us-aiglun-f
- **US La Blanche Seyne Les Alpes** — https://thefootdata.com/en/clubs/us-la-blanche-seyne-les-alpes
- **FC Céreste Reillanne** — https://thefootdata.com/en/clubs/football-club-cereste-reillanne
- **US Châteauneuf Aubignosc Peipin** — https://thefootdata.com/en/clubs/us-chateauneuf-aubignosc-peipi
- **CO St Martinois St Martin Brom** — https://thefootdata.com/en/clubs/co-st-martinois-st-martin-brom
- **AS Dauphinoise** — https://thefootdata.com/en/clubs/association-sportive-dauphin-football

## Corrections apportées à l'ancien vivier

- **Groupement Jeune Villeneuve Volx Oraison** remplacé par **US VIVO 04**.
- **Groupement Jeunesse du Bassin du Largue** remplacé par **Association SCR Riezois**.
- **Groupement Aiglun - Le Brusquet** remplacé par **US Aiglun F.**.
- **Entente Sportive Banonaise**, dont le répertoire 2026-2027 ne signale plus d'engagement après 2024-2025, remplacée par **US La Blanche Seyne Les Alpes**.
- **FC Misonnais**, absent du répertoire courant des clubs du District, remplacé par **CO St Martinois St Martin Brom**.
- Commune de référence de l'**AFC Sainte-Tulle Pierrevert** ajustée à Pierrevert, et celle du **FC Céreste Reillanne** à Saint-Michel-l'Observatoire, conformément au répertoire courant.

Les trois groupements de jeunes restent des structures distinctes : le jeu conserve leur existence documentaire dans les fiches de parcours, sans les présenter comme des clubs seniors autonomes ni supposer un rattachement administratif non vérifié.

## Références principales

1. **TheFootData — District des Alpes, saison 2026-2027**  
   https://thefootdata.com/en/districts/alpes  
   Répertoire secondaire indiquant 43 clubs dans le District, dont 40 engagés cette saison ou la précédente, avec les communes. Les 20 clubs sélectionnés sont les entrées du département 04 qui ne sont pas marquées comme anciennes participations.

2. **District des Alpes — Championnats jeunes : composition provisoire des groupes, 23 juillet 2026**  
   https://alpes.fff.fr/simple/championnats-jeunes-composition-provisoir-des-groupes/  
   Confirme notamment les engagements 2026-2027 de CA Digne 04, EP Manosque, US Moyenne Durance, AFC Sainte-Tulle Pierrevert, AS Forcalquier, FC Sisteron et les groupements jeunes associés. Les groupements restent distingués des clubs seniors.

3. **District des Alpes — Assemblée générale d'été, procès-verbal du 22 juin 2024**  
   https://alpes.fff.fr/wp-content/uploads/sites/62/bsk-pdf-manager/8bf0bccf317c7ffb47e33478b159c82b.pdf  
   Référence institutionnelle complémentaire pour les clubs affiliés et leurs dénominations.

4. **District des Alpes — Rentrée du Foot U9, saison 2023-2024**  
   https://alpes.fff.fr/wp-content/uploads/sites/62/2023/08/RENTREE-DU-FOOT-U9-Version-club.pdf#page=3  
   Confirme l'activité éducative de plusieurs clubs du département ; cette preuve historique n'est pas utilisée seule pour affirmer une activité 2026-2027.

5. **District des Alpes — Commission des statuts et règlements, listes de clubs et éducateurs**  
   https://alpes.fff.fr/wp-content/uploads/sites/62/bsk-pdf-manager/0f13853dda01d44aa2be594d89dec23d.pdf#page=6  
   Source institutionnelle complémentaire pour les noms des clubs et les responsables déclarés.

## Règles d'utilisation dans le jeu

- Les 20 clubs constituent le vivier du département 04 ; leur présence ne garantit ni détection, ni place, ni contrat.
- Les catégories jeunes sont documentaires et ne bloquent pas arbitrairement l'accès au vivier.
- Les groupements de jeunes sont distingués des clubs seniors ; un transfert vers un club parent n'est pas automatique.
- Les 20 communes sont ajoutées au répertoire des villes de départ sous le département « Alpes-de-Haute-Provence ».
- Les déplacements et transferts doivent respecter les distances du département et le niveau réel du joueur.
- Les niveaux et probabilités d'accès doivent rester différenciés : clubs régionaux, clubs départementaux, structures locales et clubs à filière jeune plus limitée.

## Contrôles à effectuer avant validation

- [x] 20 clubs exactement, noms uniques.
- [x] Chaque club est identifié comme club actif du département 04, et non comme groupement ou club du 05.
- [x] Chaque club possède une commune de référence et une source de localisation.
- [x] Les 20 communes figurent dans le répertoire des villes sélectionnables.
- [x] Les groupements de jeunes et les fiches obsolètes sont retirés du vivier senior.
- [x] Test navigateur sur la branche de travail réussi après rattachement départemental (PR #125, Actions run 53021675359).
- [x] Test navigateur sur `main` réussi (Actions run 53021810537).
- [x] Pull request revue et fusionnée dans `main`.
- [x] Déploiement GitHub Pages réussi (Actions run 53021810522).
- [x] Test navigateur du site publié réussi (Actions run 53021860596).

**Statut final : validé.**
