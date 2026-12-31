# Département 02 — Aisne : audit du vivier de 20 clubs 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**  
**PR initiale :** https://github.com/daiakdidid/football-career/pull/77 — fusionnée dans `main`.  
**Finalisation du rattachement départemental :** PR #115, fusionnée dans `main` (commit `919a40976dff6f3d0a7f07673933e062d4ab1e22`).  
**Périmètre :** 20 clubs réels retenus dans le vivier du département 02, dans `game-data.js`.

## Finalisation technique du département

Les 20 lieux du vivier portent désormais explicitement `departmentNumber: "02"`. Le test navigateur filtre sur ce rattachement, contrôle exactement 20 clubs distincts dans 20 communes et vérifie la présence des 20 communes dans le répertoire des villes.

Répertoire secondaire de contrôle des affiliations et des fiches de club : https://thefootdata.com/en/districts/aisne

## Méthode de sélection

Le District Aisne de Football publie un calendrier officiel U13 D1 de brassage, phase 2, pour la saison 2026-2027. Les groupes A, B et C identifient les équipes/club et leur commune ou lieu de rencontre. Le vivier du jeu retient 20 clubs distincts dans ces groupes : 8 du groupe A, 9 du groupe B et 3 du groupe C.

Cette source confirme l'activité footballistique récente des équipes et permet d'associer chaque libellé de compétition à une commune de référence. **Un lieu de plateau n'est pas nécessairement l'adresse du siège administratif ni l'unique terrain du club** : la commune est donc utilisée comme commune footballistique de référence dans le jeu, sans prétendre certifier une adresse postale ou un stade permanent.

Le procès-verbal de l'Assemblée générale du District du 29 novembre 2024 apporte un contrôle institutionnel complémentaire de l'identité de nombreux clubs (notamment ASPTT Laon, RC Bohain, Olympique Saint-Quentin, US Chauny, US Guignicourt, US Brissy-Hamégicourt, Entente Itancourt-Neuville, US de Ribemont-Mézières FC, FC 3 Châteaux, US du Chemin des Dames, BCV Football Club et Union Sportive Belleu). Les libellés de compétition 2026-2027 restent conservés lorsqu'ils diffèrent du nom administratif ou lorsqu'une entente/groupe de jeunes est utilisé.

## Les 20 clubs retenus

| # | Nom affiché dans le jeu | Libellé de référence / rapprochement | Commune de référence | Groupe U13 D1 |
|---:|---|---|---|---|
| 1 | PTT Laon | ASPTT Laon | Laon | A |
| 2 | Thiérache du Centre | Thiérache du Centre | La Capelle | A |
| 3 | Marle | Marle S. | Marle | A |
| 4 | Montcornet | Et.S. Montcornet | Montcornet | A |
| 5 | Guignicourt | U.S. Guignicourt | Guignicourt | A |
| 6 | Chemin des Dames | Union Sportive du Chemin des Dames | Corbeny | A |
| 7 | Buire Hirson Watigny | Buire Hirson Watigny | Buire | A |
| 8 | Athies SS Laon | CSOM Athies SS/Laon | Athies-sous-Laon | A |
| 9 | Bohain | R.C. Bohain | Bohain-en-Vermandois | B |
| 10 | Olympique Saint-Quentin | O. St Quentin | Saint-Quentin | B |
| 11 | Moy Aisne | Ste A.S. Moy de l'Aisne | Moy-de-l'Aisne | B |
| 12 | Brissy-Hamégicourt | U.S. Brissy Hamegicourt | Brissy-Hamégicourt | B |
| 13 | Arsenal Club | ABC Arsenal | Charmes | B |
| 14 | Itancourt | E. Itancourt Neuville | Itancourt | B |
| 15 | Ribemont | U.S. de Ribemont Mezieres FC | Ribemont | B |
| 16 | 3 Châteaux | FC 3 Chateaux | Coucy-le-Château-Auffrique | B |
| 17 | Chauny | U.S. Chauny | Chauny | B |
| 18 | Vallée Ailette | US Vallée de l'Ailette | Chavignon | C |
| 19 | Belleu | Union Sportive Belleu | Belleu | C |
| 20 | BCV | BCV Football Club | Braine | C |

## Références officielles

1. **District Aisne de Football — Calendrier U13 D1 et D2, brassage phase 2 2026-2027**  
   PDF : https://aisne.fff.fr/wp-content/uploads/sites/83/2026/11/Calendrier-U13-D1-et-D2.pdf  
   - Groupe A, page 1 : équipes et lieux de PTT Laon, Thiérache du Centre, Marle, Montcornet, Guignicourt, Chemin des Dames, Buire Hirson Watigny et Athies SS Laon.
   - Groupe B, page 2 : Bohain, O. St Quentin, Moy Aisne, Brissy-Hamégicourt, Arsenal Club, Itancourt, Ribemont, 3 Châteaux et Chauny.
   - Groupe C, page 3 : Vallée Ailette, Belleu et BCV, entre autres équipes.
   - Publication du District relative à la phase 2 U12-U13 : https://aisne.fff.fr/simple/phase-2-u12-u13-brassage/

2. **District Aisne de Football — Procès-verbal de l'Assemblée générale ordinaire des clubs, 29 novembre 2024**  
   PDF : https://aisne.fff.fr/wp-content/uploads/sites/83/bsk-pdf-manager/0aa7e9aaa0d58d04eb1604eb320a70a2.pdf  
   Le document distingue les clubs présents et absents et donne leurs dénominations institutionnelles. Il sert de contrôle d'identité complémentaire, pas de preuve de leur niveau sportif 2026-2027.

3. **District Aisne de Football — Engagements seniors 2026-2027**  
   https://aisne.fff.fr/simple/engagements-4/  
   Cette publication confirme que le District a ouvert les engagements seniors 2026-2027 et donne des listes par division. Elle sert de contexte départemental ; elle ne permet pas à elle seule d'attribuer une division senior à chacun des 20 clubs du vivier.

## Règles d'utilisation dans le jeu

- Les 20 clubs forment le vivier départemental ; leur présence dans la base n'est pas une promesse de place, de détection, de contrat ou de temps de jeu.
- La preuve U13 D1 confirme une équipe engagée dans cette catégorie et cette phase, pas l'accueil automatique de tous les âges de 5 à 20 ans.
- Les catégories jeunes restent des informations documentaires et ne bloquent pas arbitrairement l'accès au vivier. Les règles générales d'âge, de niveau, de proximité et de réalisme de carrière continuent de s'appliquer.
- Les 20 communes ont aussi été ajoutées au répertoire des villes de départ, avec le département « Aisne », afin qu'elles soient sélectionnables et que le calcul des bassins de proximité les rattache au bon département.
- La commune est une référence de localisation pour le jeu. Les déplacements et transferts doivent rester cohérents avec la géographie réelle du département et le niveau du joueur.
- Les noms affichés sont des libellés courts de jeu ; les rapprochements administratifs sont conservés dans les fiches club lorsque le procès-verbal du District permet de les étayer.

## Contrôles à effectuer avant validation

- [x] 20 clubs exactement, noms uniques.
- [x] Chaque club possède une commune de référence et une source de localisation.
- [x] Les 20 communes figurent dans le répertoire des villes sélectionnables.
- [x] Chaque club est retrouvé dans le calendrier officiel 2026-2027.
- [x] Les rapprochements de dénominations ne sont pas présentés comme des preuves d'adresse.
- [x] Test navigateur sur la branche de travail réussi (finalisation PR #115, Actions run 53016976715).
- [x] Test navigateur sur `main` réussi (Actions run 53017097543).
- [x] Pull request fusionnée ; déploiement GitHub Pages réussi (Actions run 53017097592).
- [x] Test navigateur du site publié réussi (Actions run 53017094099).

**Statut final : validé.**
