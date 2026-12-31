# Département 32 — Gers : audit du vivier de 20 clubs seniors 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**

## Périmètre et méthode

20 associations de football à 11 avec une activité senior documentée en 2026-2027, réparties dans 20 communes actuelles du Gers. La sélection croise la composition officielle des divisions seniors D1 à D4 publiée par le District du Gers, les procès-verbaux officiels de la Commission des compétitions et les fiches individuelles TheFootData.

Le District a annoncé une entente Manciet-Eauze-RBA FCF regroupant plusieurs équipes. Cette entente est volontairement exclue du vivier des 20 clubs autonomes. Les équipes réserves d'Auch, d'Aignan, de Pavie, de Gimont et des autres clubs sont comptées comme équipes d'une seule association, jamais comme des clubs supplémentaires.

## Les 20 associations retenues

| # | Club | Commune actuelle | Niveau senior du club |
|---:|---|---|---|
| 1 | Auch Football | Auch | Régional 1 (équipe 1) / Départemental 1 (équipe 2) / Départemental 2 (équipe 3) |
| 2 | Cologne F.C. | Cologne | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 3 | Et.S. Gimontoise | Gimont | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 4 | Lombez Olympic F.C. | Lombez | Départemental 1 (équipe 1) / Départemental 4 (équipe 2) |
| 5 | Mauvezin F.C. | Mauvezin | Départemental 1 (équipe 1) / Départemental 4 (équipe 2) |
| 6 | A.S. Monferran Saves | Monferran-Savès | Départemental 1 (équipe 1) / Départemental 2 (équipe 2) |
| 7 | F.C. Pavien | Pavie | Départemental 1 (équipe 1) / Départemental 2 (équipe 2) / Départemental 3 (équipe 3) |
| 8 | U.S. Aignanaise | Aignan | Régional 2 (équipe 1) / Départemental 1 (équipe 2) / Départemental 4 (équipe 3) |
| 9 | U.S. Aubietaine-Usa | Aubiet | Départemental 1 (équipe 1) / Départemental 2 (équipe 2) / Départemental 3 (équipe 2) |
| 10 | U.S. Durannaise | Duran | Départemental 2 (équipe 1) / Départemental 3 (équipe 2) |
| 11 | U.S. Pauilhac Ste Radegonde | Pauilhac | Départemental 2 (équipe 1) |
| 12 | J. Tougetoise | Touget | Départemental 2 (équipe 1) |
| 13 | F.C. Castera Verduzan | Castéra-Verduzan | Départemental 3 (équipe 1) |
| 14 | S.C. Solomiacais | Solomiac | Départemental 3 (équipe 1) |
| 15 | S.C. St Clarais | Saint-Clar | Départemental 3 (équipe 1) / Départemental 4 (équipe 2) |
| 16 | F.C. Mirandais | Mirande | Départemental 3 (équipe 1) / Départemental 4 (équipe 2) |
| 17 | Sporting Club Saramonais | Saramon | Départemental 3 (équipe 1) |
| 18 | Union Sportive Simorraine | Simorre | Départemental 3 (équipe 1) |
| 19 | F.C. Risclois | Riscle | Départemental 4 (équipe 1) |
| 20 | U.S. Lectouroise | Lectoure | Départemental 4 (équipe 1) |

## Sources

### Officielles
- District du Gers, [composition des divisions seniors D1 à D4 2026-2027, publiée le 28 juillet 2026](https://districtfootgers.fff.fr/simple/divisions-2026-2027/).
- District du Gers, [procès-verbal du Comité Directeur du 31 août 2026, niveau des clubs en Ligue et composition des divisions](https://districtfootgers.fff.fr/wp-content/uploads/sites/69/bsk-pdf-manager/d8ca668aed3cd7d784d4606d71fbc3b9.pdf#page=4).
- INSEE, [Code officiel géographique du Gers au 1er janvier 2026](https://www.insee.fr/fr/metadonnees/geographie/departement/32-gers).

### Sources secondaires
- TheFootData, [District du Gers : clubs et compétitions seniors 2026-2027](https://thefootdata.com/en/districts/gers).
- Fiches individuelles des 20 clubs renseignées dans `clubDetails` pour recouper l'affiliation, la commune, l'activité 2026-2027 et le niveau senior.

## Contrôles de réalisme et d'âge

- 20 associations distinctes, 20 communes distinctes.
- L'entente Manciet-Eauze-RBA FCF et les autres groupements identifiés sont exclus.
- Les clubs à équipes multiples sont comptés une seule fois ; les équipes premières et réserves sont différenciées.
- Les niveaux R1, R2 et les divisions départementales sont conservés sans gonfler artificiellement le niveau d'un club.
- Les anciennes limites génériques U13 (11-13 ans) sont supprimées : elles ne constituent pas une preuve d'âge minimal.
- **Attention à l'âge de 5 ans :** une activité senior ne prouve pas l'accueil d'un enfant de 5 ans. Aucun accueil U6/U7 n'est affirmé pour les 20 clubs sans justificatif propre au club. Ils constituent un vivier de carrière et de destinations possibles ; l'éligibilité de départ à 5 ans doit être confirmée séparément club par club.

## Validation technique

- [x] 20 associations distinctes, chacune avec une fiche de club et une activité senior 2026-2027.
- [x] 20 communes actuelles distinctes, contrôlées par INSEE.
- [x] Ententes/groupements exclus du vivier.
- [x] Équipes premières et réserves différenciées.
- [x] Sources officielles et secondaires distinguées.
- [x] Suppression des barrières d'âge U13 non prouvées.
- [x] Test navigateur sur la branche (GitHub Actions, run 1035).
- [x] Fusion dans `main` (PR #180, commit `75fc14daaa71e3eef158f7e2843d99b3a3f40aac`).
- [x] Tests navigateur sur `main` (GitHub Actions, run 1036, succès).
- [x] Déploiement GitHub Pages (run 771, succès).
- [x] Vérification du site publié par navigateur (Live browser verification, run 634, succès).

**Statut final : département 32 clôturé.** La version fusionnée a passé les tests navigateur sur `main`, le déploiement GitHub Pages et le test navigateur du site public. La réserve sur l'accueil U6/U7 individuel des 20 clubs est maintenue : aucune disponibilité à 5 ans n'est supposée sans preuve propre au club.
