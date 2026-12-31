# Département 14 — Calvados : audit de 20 clubs autonomes 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**

## Méthode et niveau de preuve

L'ancienne intégration reposait sur une liste de challenge U13 futsal. Cette liste ne suffisait pas à établir un réseau réaliste de clubs pour une carrière de football extérieur. Elle est remplacée par **20 clubs affiliés, autonomes et engagés dans des compétitions seniors masculines en 2026-2027**, répartis dans **20 communes distinctes**.

Le répertoire TheFootData du District Calvados recense 152 clubs, dont 141 engagés cette saison ou la précédente. Les 20 fiches individuelles ci-dessous ont été contrôlées pour le nom, l'affiliation, l'adresse/commune et les équipes seniors enregistrées. TheFootData est une **source secondaire** ; aucun document officiel unique couvrant les 20 clubs et leurs niveaux seniors n'a été trouvé dans les sources accessibles. Le présent audit ne présente donc pas ces données secondaires comme des preuves officielles.

Les anciens seuils génériques U13 de 11 à 13 ans sont supprimés. Les niveaux seniors sont conservés comme informations de compétition, sans transformer une catégorie jeune en limite d'âge.

## Vivier retenu

| Club intégré | Commune de référence | Activité senior masculine 2026-2027 |
|---|---|---|
| AF Virois | Vire | National 2, R2 |
| Bayeux FC | Bayeux | R1, R2, D2 |
| SU Dives Cabourg Football | Dives-sur-Mer | R1, R2, D1 |
| FC Troarn | Troarn | D1, D2 |
| AS Coulonces Campagnoles | Coulonces | D3 |
| AS St Vigor Le Grand | Saint-Vigor-le-Grand | D1, D3 |
| AS Verson | Verson | R3, D1, D2 |
| Sporting Club Herouville Football | Hérouville-Saint-Clair | R2, D1, D2, D3 |
| Football Mixte Condé en Normandie | Condé-en-Normandie | D2, D4 |
| FC Vital Demouville Cuverville | Démouville | D2 |
| UA St Sever | Noues-de-Sienne | D2, D3 |
| USON Mondeville | Mondeville | R2, R3, D2 |
| FC Moyaux | Moyaux | D3 |
| FC de Mouen | Mouen | D1, D3 |
| Bourguebus Soliers FC | Bourguébus | R3, D1, D4 |
| ES du Tronquay | Le Tronquay | D1, D4 |
| AS Potigny-Villers-Canivet-Ussy | Potigny | D1, D3 |
| AS Ifs | Ifs | R2, D1, D2 |
| US Pont-l'Évêque | Pont-l'Évêque | R3, D1, D3 |
| Stade Malherbe Caen | Caen | Ligue 3, National 2 |

**Bilan géographique :** 20 clubs distincts dans 20 communes distinctes. Le nom composé de l'AS Potigny-Villers-Canivet-Ussy correspond à une seule affiliation/structure de club, et non à un groupement de jeunes.

## Sources

1. **District du Calvados — site officiel** : contexte institutionnel et accès aux compétitions départementales.  
   https://foot14.fff.fr/

2. **TheFootData — District Calvados** (source secondaire) : 152 clubs répertoriés, dont 141 engagés cette saison ou la précédente ; répertoire et fiches individuelles.  
   https://thefootdata.com/en/districts/calvados

3. **Fiches individuelles TheFootData** (source secondaire, une fiche par club ; affiliation, commune et équipes seniors 2026-2027) :
   - AF Virois — https://thefootdata.com/en/clubs/af-virois
   - Bayeux FC — https://thefootdata.com/en/clubs/bayeux-fc
   - SU Dives Cabourg Football — https://thefootdata.com/en/clubs/su-dives-cabourg-football
   - FC Troarn — https://thefootdata.com/en/clubs/f-ctroarn
   - AS Coulonces Campagnoles — https://thefootdata.com/en/clubs/as-coulonces-campagnoles
   - AS St Vigor Le Grand — https://thefootdata.com/en/clubs/as-st-vigor-le-grand
   - AS Verson — https://thefootdata.com/en/clubs/am-s-verson
   - Sporting Club Herouville Football — https://thefootdata.com/en/clubs/sporting-club-herouville-football
   - Football Mixte Condé en Normandie — https://thefootdata.com/en/clubs/football-mixte-conde-en-normandie
   - FC Vital Demouville Cuverville — https://thefootdata.com/en/clubs/football-club-vital-demouville-cuverville
   - UA St Sever — https://thefootdata.com/en/clubs/ua-st-sever
   - USON Mondeville — https://thefootdata.com/en/clubs/us-ouvriere-normande-mondeville
   - FC Moyaux — https://thefootdata.com/en/clubs/f-c-moyaux
   - FC de Mouen — https://thefootdata.com/en/clubs/fc-de-mouen
   - Bourguebus Soliers FC — https://thefootdata.com/en/clubs/bourguebus-soliers-f-c
   - ES du Tronquay — https://thefootdata.com/en/clubs/evs-du-tronquay
   - AS Potigny-Villers-Canivet-Ussy — https://thefootdata.com/en/clubs/aspotigny-villers-canivet-ussy
   - AS Ifs — https://thefootdata.com/en/clubs/as-ifs
   - US Pont-l'Évêque — https://thefootdata.com/en/clubs/us-pont-leveque
   - Stade Malherbe Caen — https://thefootdata.com/en/clubs/st-malherbe-caen-calvbnorm

## Contrôles de validation

- [x] 20 clubs affiliés distincts et autonomes.
- [x] 20 communes distinctes.
- [x] 20 fiches individuelles recoupées pour l'affiliation, la commune et l'activité senior 2026-2027.
- [x] Chaque club retenu dispose d'au moins une équipe senior masculine de championnat répertoriée.
- [x] Les groupements et ententes ne sont pas comptés comme clubs autonomes.
- [x] Anciennes entrées du challenge U13 futsal retirées du vivier principal.
- [x] Anciens seuils génériques U13 (11-13 ans) supprimés.
- [x] Le répertoire des villes est aligné sur les 20 communes.
- [x] Tests navigateur sur la branche réussis (PR #110, run 53015189871).
- [x] Fusion dans `main` (PR #110, commit `b3060469d31793400a5470b0c86b8899a837590f`).
- [x] Tests navigateur sur `main` réussis (run 53015337442).
- [x] Déploiement GitHub Pages réussi (run 53015337594).
- [x] Test navigateur du site réellement publié réussi (run 53015402367).

**Statut final : département 14 validé, fusionné, déployé et vérifié sur le site publié.**
