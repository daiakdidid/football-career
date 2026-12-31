# Département 28 — Eure-et-Loir : audit du vivier de 20 clubs 2026-2027

**État : audit sur branche ; validation finale après tests, fusion et publication.**

## Périmètre et méthode

20 associations de football à 11 avec une équipe senior engagée en 2026-2027, réparties dans 20 communes actuelles du département. La sélection couvre des équipes premières de D1 à D3 et, lorsque le club possède une équipe première de niveau régional ou national, l'équipe départementale est explicitement distinguée. Une réserve n'est jamais comptée comme un club autonome.

Les fiches individuelles TheFootData constituent les sources secondaires de contrôle de l'activité 2026-2027, de l'affiliation et de la localisation. Le District d'Eure-et-Loir confirme officiellement la reprise des championnats seniors les 5 et 6 septembre 2026 et publie des procès-verbaux de sa Commission sportive pour la saison 2026-2027. Le référentiel communal est recoupé avec le document INSEE du département. C'Chartres Football est classé National 2 dans le document officiel de la Ligue Centre-Val de Loire.

## Les 20 associations retenues

| # | Club | Commune actuelle | Niveau senior retenu |
|---:|---|---|---|
| 1 | Dammarie Foot Bois Gueslin | Dammarie | Régional 3 (équipe 1) / Départemental 1 (équipe 2) |
| 2 | Am.S. Treon | Tréon | Départemental 1 |
| 3 | F.C. Leves | Lèves | Départemental 1 |
| 4 | C'Chartres Football | Chartres | National 2 |
| 5 | Av. Ymonville | Ymonville | Départemental 1 |
| 6 | A.S. Tout Horizon Dreux | Dreux | Départemental 1 |
| 7 | Av.S. Chateauneuf En Thymerais | Châteauneuf-en-Thymerais | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 8 | Am.S. Nogent Le Rotrou | Nogent-le-Rotrou | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) |
| 9 | U.S. Brezolles | Brezolles | Départemental 1 (équipe 1) / Départemental 3 (équipe 2) / Départemental 4 (équipe 3) |
| 10 | Am. Gallardon | Gallardon | Départemental 2 |
| 11 | Am. De Luce Football | Lucé | Régional 3 (équipe 1) / Départemental 2 (équipe 2) / Départemental 3 (équipe 3) |
| 12 | Amilly Fc | Amilly | Départemental 2 |
| 13 | Ent.S. Nogent Le Roi | Nogent-le-Roi | Régional 3 (équipe 1) / Départemental 2 (équipe 2) / Départemental 4 (équipe 3) |
| 14 | F.C. Remois St. Remy Sur Avre | Saint-Rémy-sur-Avre | Départemental 2 (équipe 1) / Départemental 4 (équipe 2) |
| 15 | Football Club Les Bords De L'Eure | Le Coudray | Départemental 2 (équipe 1) / Départemental 3 (équipe 2) |
| 16 | A.S. Villemeux S/eure | Villemeux-sur-Eure | Départemental 2 (équipe 1) / Départemental 3 (équipe 2) |
| 17 | Am.S. Anet | Anet | Départemental 3 |
| 18 | F.C. Du Perche Senonchois | Senonches | Départemental 3 (équipe 1) / Départemental 4 (équipe 2) |
| 19 | U.S. Cloyes Droue | Cloyes-les-Trois-Rivières | Départemental 3 (équipe 1) / Départemental 4 (équipe 2) |
| 20 | La Gauloise Le Gault St Denis | Gault-Saint-Denis | Départemental 3 |

## Sources

### Officielles
- District Eure-et-Loir, [agenda officiel : reprise des championnats seniors les 5 et 6 septembre 2026](https://eure-et-loir.fff.fr/__trashed-2/).
- District Eure-et-Loir, [procès-verbal de la Commission départementale sportive du 15 décembre 2026](https://eure-et-loir.fff.fr/wp-content/uploads/sites/41/bsk-pdf-manager/01dfe375752a17af468516fcc66363b5.pdf).
- INSEE, [référentiel communal du département d'Eure-et-Loir](https://www.insee.fr/fr/statistiques/fichier/8290591/ensemble.pdf#page=363).
- Ligue Centre-Val de Loire, [assemblées générales 2026-2027 : C'Chartres Football en National 2](https://foot-centre.fff.fr/wp-content/uploads/sites/9/bsk-pdf-manager/d441abb4bc29b13aff3a883afaee605a.pdf#page=1).

### Sources secondaires
- TheFootData, [District Eure-et-Loir : clubs et compétitions 2026-2027](https://thefootdata.com/en/districts/eure-et-loir).
- Les fiches individuelles de chaque club sont renseignées dans `clubDetails` et permettent de recouper l'activité, l'adresse, l'affiliation et le niveau senior.

## Contrôles de réalisme et d'âge

- Les 20 entrées correspondent à 20 associations et 20 communes distinctes.
- Les clubs à équipes multiples sont comptés une seule fois ; l'équipe première et les réserves sont différenciées dans le niveau retenu.
- Les anciennes limites génériques U13 (11-13 ans) sont supprimées : elles ne constituent pas une preuve d'âge minimal.
- **Attention à l'âge de 5 ans :** le District publie des événements U7 et des actions U6-U9, mais cela ne prouve pas que chacun des 20 clubs possède une section U6/U7 ouverte cette saison. La base présente ces clubs comme lieux de carrière et destinations possibles, sans affirmer que tous accueillent individuellement un enfant de 5 ans. La disponibilité initiale à cet âge doit être fondée sur une preuve propre au club, et non déduite de son équipe senior.

## Validation technique

- [x] 20 associations distinctes.
- [x] 20 communes actuelles distinctes.
- [x] Sources officielles et secondaires distinguées.
- [x] Équipe première et réserves différenciées dans les cas utiles.
- [x] Suppression des barrières d'âge U13 non prouvées.
- [ ] Test navigateur sur la branche.
- [ ] Fusion dans `main`.
- [ ] Tests navigateur sur `main`.
- [ ] Déploiement GitHub Pages.
- [ ] Vérification du site publié.

**Statut final : en attente des tests, de la fusion et de la vérification du site publié.**
