# Département 34 — Hérault : audit du vivier de 20 clubs seniors masculins 2026-2027

**État : audit sur branche ; validation finale après tests, fusion et publication.**

## Périmètre et méthode

20 associations de football à 11 avec une équipe senior masculine documentée en 2026-2027, réparties dans 20 communes actuelles de l'Hérault. La sélection croise les procès-verbaux officiels de la Commission Seniors du District de l'Hérault (calendriers et modifications D1 à D5) et les fiches individuelles TheFootData pour vérifier l'affiliation, la commune, l'activité masculine senior et le niveau de chaque équipe.

L'ancien candidat U.S. Lunel est écarté : sa fiche ne montre plus d'équipe masculine senior depuis 2022-2023. Il est remplacé par le F.C. Boujan Méditerranée, engagé en Départemental 3 en 2026-2027. Les ententes et groupements identifiés ne sont pas comptés parmi les 20 associations autonomes.

Le Montpellier Hérault Sport Club reste référencé comme académie professionnelle dans la fiche géographique de Montpellier, mais n'est pas ajouté une deuxième fois au vivier des 20 clubs amateurs.

## Les 20 associations retenues

| # | Club | Commune actuelle | Niveau senior du club |
|---:|---|---|---|
| 1 | A.S. Atlas Paillade | Montpellier | National 2 (équipe 1) / Régional 2 (équipe 2) / Départemental 2 (équipe 3) / Départemental 4 (équipe 5) |
| 2 | Avenir Sportif Beziers | Béziers | Régional 1 (équipe 1) / Départemental 1 (équipe 2) |
| 3 | Av.S. Frontignan A.C. | Frontignan | Régional 1 (équipe 1) / Départemental 1 (équipe 2) |
| 4 | R.C.O. Agathois | Agde | Régional 1 (équipe 1) / Régional 2 (équipe 2) |
| 5 | La Clermontaise | Clermont-l'Hérault | Régional 1 (équipe 1) / Départemental 1 (équipe 2) |
| 6 | Sporting Club Setois | Sète | Régional 1 (équipe 1) / Départemental 3 (équipe 2) |
| 7 | A.S. Fabreguoise | Fabrègues | Régional 2 (équipe 1) / Régional 3 (équipe 2) |
| 8 | A.S. Lattoise | Lattes | Régional 3 (équipe 1) / Départemental 2 (équipe 2) |
| 9 | U. S. Mauguio Carnon | Mauguio | Régional 3 (équipe 1) / Départemental 3 (équipe 2) |
| 10 | Castelnau Le Cres F.C. | Castelnau-le-Lez | Régional 2 (équipe 1) / Départemental 2 (équipe 2) |
| 11 | A.S. Pignan | Pignan | Régional 3 (équipe 1) / Départemental 4 (équipe 2) |
| 12 | F.C. Vailhauquois | Vailhauquès | Départemental 3 (équipe 1) |
| 13 | F.C. Laverune | Lavérune | Départemental 3 (équipe 1) / Départemental 4 (équipe 2) |
| 14 | A.S. Canetoise | Canet | Régional 2 (équipe 1) / Départemental 3 (équipe 2) |
| 15 | F.C. St Pargoirien | Saint-Pargoire | Départemental 3 (équipe 1) |
| 16 | Etoile Sportive Paulhanaise | Paulhan | Régional 2 (équipe 1) / Départemental 2 (équipe 2) |
| 17 | A.S. St Mathieu De Treviers | Saint-Mathieu-de-Tréviers | Départemental 3 (équipe 1) / Départemental 5 (équipe 2) |
| 18 | A.S. Mirevalaise | Mireval | Départemental 2 (équipe 1) / Départemental 4 (équipe 2) / Départemental 5 (équipe 3) |
| 19 | F.C.Sussargues | Sussargues | Départemental 1 (équipe 1) / Départemental 4 (équipe 2) |
| 20 | F. C. Boujan Mediterranee | Boujan-sur-Libron | Départemental 3 (équipe 1) |

## Sources

### Officielles
- District de l'Hérault, [procès-verbal de la Commission Seniors du 26 août 2026 — calendrier général et calendriers seniors publiés pour 2026-2027](https://herault.fff.fr/wp-content/uploads/sites/77/bsk-pdf-manager/5d312a8e7556354528bd95c786184bc2.pdf).
- District de l'Hérault, [procès-verbal de la Commission Seniors du 18 novembre 2026 — modifications D1 à D4 et rencontres seniors](https://herault.fff.fr/wp-content/uploads/sites/77/bsk-pdf-manager/85a1a6c3c28f354fa378311625b4dba8.pdf).
- District de l'Hérault, [procès-verbal de la Commission Seniors du 9 décembre 2026 — calendrier seniors et engagements](https://herault.fff.fr/wp-content/uploads/sites/77/bsk-pdf-manager/e688af4d8af75c72a6ebe85d9c683cd9.pdf).
- INSEE, [Code officiel géographique de l'Hérault au 1er janvier 2026](https://www.insee.fr/fr/metadonnees/geographie/departement/34-herault).

### Sources secondaires
- TheFootData, [District de l'Hérault : clubs et compétitions seniors 2026-2027](https://thefootdata.com/en/districts/herault).
- Fiches individuelles des 20 clubs renseignées dans `clubDetails` pour recouper l'affiliation, la commune, l'activité masculine senior 2026-2027 et le niveau des équipes.

## Contrôles de réalisme et d'âge

- 20 associations distinctes, 20 communes distinctes.
- L'U.S. Lunel est exclue car sa fiche ne montre plus d'équipe masculine senior active en 2026-2027.
- Le F.C. Boujan Méditerranée est retenu à sa place, avec une équipe masculine en D3.
- Les clubs à équipes multiples sont comptés une seule fois ; les équipes premières et réserves sont différenciées.
- Les niveaux N2, R1, R2, R3 et les divisions départementales sont conservés sans gonfler artificiellement le niveau d'un club.
- Les anciennes limites génériques U13 (11-13 ans) sont supprimées : elles ne constituent pas une preuve d'âge minimal.
- **Attention à l'âge de 5 ans :** une activité senior ne prouve pas l'accueil d'un enfant de 5 ans. Aucun accueil U6/U7 n'est affirmé pour les 20 clubs sans justificatif propre au club. Ils constituent un vivier de carrière et de destinations possibles ; l'éligibilité de départ à 5 ans doit être confirmée séparément club par club.

## Validation technique

- [x] 20 associations distinctes avec activité masculine senior 2026-2027.
- [x] 20 communes actuelles distinctes, contrôlées par INSEE.
- [x] Club sans équipe masculine senior actuelle écarté.
- [x] Équipes premières et réserves différenciées.
- [x] Sources officielles et secondaires distinguées.
- [x] Suppression des barrières d'âge U13 non prouvées.
- [ ] Test navigateur sur la branche.
- [ ] Fusion dans `main`.
- [ ] Tests navigateur sur `main`.
- [ ] Déploiement GitHub Pages.
- [ ] Vérification du site publié.

**Statut final : en attente des tests, de la fusion et de la vérification du site publié.**
