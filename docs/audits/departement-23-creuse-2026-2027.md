# Département 23 — Creuse : audit du vivier de 20 clubs 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**

**Périmètre :** 20 clubs distincts dans 20 communes. Le vivier est établi à partir des calendriers officiels Seniors 2026-2027 du District de la Creuse (D1, D2 poules A et B), puis recoupé avec le répertoire départemental des clubs et les fiches publiques FFF.

## Méthode et preuves

La sélection retient des associations de football identifiables, présentes dans les compétitions officielles du District en 2026-2027. Les groupements de jeunes (GJ) ne sont pas comptés comme clubs autonomes supplémentaires. Lorsque le calendrier indique une équipe réserve (suffixe « (2) »), le club reste compté une seule fois ; l'activité de l'association et de son équipe première est vérifiée séparément dans le répertoire public.

Les calendriers D1, D2-A et D2-B constituent la preuve officielle d'engagement en compétition. Le répertoire Mon Petit Club, qui déclare reprendre le référentiel public FFF, sert au recoupement des noms et des communes. Les fiches de club consultées confirment notamment les adresses et les équipes engagées pour la saison 2026-2027.

Sources :
- District de la Creuse, *Calendriers des Seniors 2026-2027* : https://foot23.fff.fr/simple/calendriers-des-seniors-garcons-et-filles/
- District de la Creuse, *Départemental 1 — Poule unique 2026-2027* : https://foot23.fff.fr/wp-content/uploads/sites/30/bsk-pdf-manager/550f1f04669c16c7f42a1056cdef94c7.pdf
- District de la Creuse, *Départemental 2 — Poule A 2026-2027* : https://foot23.fff.fr/wp-content/uploads/sites/30/bsk-pdf-manager/6d7695323553520962066eaf69dd2939.pdf
- District de la Creuse, *Départemental 2 — Poule B 2026-2027* : https://foot23.fff.fr/wp-content/uploads/sites/30/bsk-pdf-manager/d4bb991c80543cc80e27a898c8c37fa8.pdf
- Mon Petit Club, répertoire du District de la Creuse (référentiel public FFF) : https://monpetitclub.fr/districts/district-de-la-creuse-45/
- Mon Petit Club, fiche US Auzances : https://monpetitclub.fr/clubs/us-auzances-4245/
- Mon Petit Club, fiche JS Chambonnaise : https://www.sportcorico.com/clubs/js-chambonnaise
- Mon Petit Club, fiche ES Évaux-Budelière : https://monpetitclub.fr/clubs/es-evaux-budeliere-4478/
- Mon Petit Club, fiche USC Bourganeuf (contrôle de recoupement territorial, non retenu dans le vivier final) : https://monpetitclub.fr/clubs/usc-bourganeuf-101041/

## Les 20 clubs retenus

| # | Club affiché dans le jeu | Commune de référence | Activité officielle 2026-2027 |
|---:|---|---|---|
| 1 | US Auzances | Auzances | Seniors D1 |
| 2 | Avenir Gouzon | Gouzon | Seniors D1 — équipe réserve ; équipe première en Ligue |
| 3 | AS Bussière-Dunoise | Bussière-Dunoise | Seniors D2, poule A |
| 4 | CA Peyrat-la-Nonière | Peyrat-la-Nonière | Seniors D1 |
| 5 | CO Chénérailles | Chénérailles | Seniors D2, poule B |
| 6 | CS Boussac | Boussac | Seniors D1 — équipe réserve ; équipe première en Ligue |
| 7 | EF Aubussonnais | Aubusson | Seniors D1 — équipe réserve ; équipe première en Ligue |
| 8 | ES Bénévent-Marsac | Bénévent-l'Abbaye | Seniors D1 |
| 9 | ES Dun-Naillat | Dun-le-Palestel | Seniors D2, poule A |
| 10 | ES Évaux-Budelière | Évaux-les-Bains | Seniors D1 |
| 11 | ESM La Souterraine | La Souterraine | Seniors D2, poule A |
| 12 | FC Guéret | Guéret | Seniors D2, poule A |
| 13 | FC Sainte-Feyre Rapid | Sainte-Feyre | Seniors D2, poule B — équipe réserve ; équipe première en Ligue |
| 14 | JS Chambonnaise | Chambon-sur-Voueize | Seniors D1 |
| 15 | Mérinchal USS | Mérinchal | Seniors D1 |
| 16 | SC Sardentais | Sardent | Seniors D2, poule B |
| 17 | ES Saint-Silvain-Montaigut | Saint-Silvain-Montaigut | Seniors D2, poule B |
| 18 | St-Sébastien-Azérables | Saint-Sébastien | Seniors D2, poule A |
| 19 | US Saint-Fiel | Saint-Fiel | Seniors D2, poule A |
| 20 | US Versillacoise | Saint-Agnant-de-Versillat | Seniors D1 |

## Règles d'âge et réalisme

L'engagement senior atteste l'activité du club, sans imposer de limite d'âge au joueur. Les anciennes bornes génériques de catégorie U13 ne sont pas utilisées comme limites d'accès. Les règles générales du jeu et les limites d'âge explicitement vérifiées ailleurs continuent de s'appliquer.

Les clubs sont comptés une seule fois, même lorsque le calendrier mentionne une équipe réserve. Les groupements de jeunes ne sont pas ajoutés comme clubs autonomes. Le vivier est réparti dans 20 communes, sans doublon géographique.

## Contrôles de validation

- [x] 20 noms de clubs distincts recensés dans les compétitions officielles du District 2026-2027.
- [x] 20 communes de référence distinctes.
- [x] Rattachement explicite des 20 lieux au département `23`.
- [x] Les 20 communes sont présentes dans le répertoire géographique du jeu.
- [x] Sources officielles de compétition et source secondaire de localisation enregistrées dans les fiches.
- [x] Aucun groupement de jeunes compté comme club autonome supplémentaire.
- [x] Aucun seuil d'âge U13 générique appliqué aux clubs seniors.
- [x] Test navigateur sur la branche réussi (run 53028840239).
- [x] Fusion dans `main` (PR #145, commit `e22b5a47daa44877af7f4aa5a94f903c6256aeeb`).
- [x] Tests navigateur sur `main` réussis (run 53028963161).
- [x] Déploiement GitHub Pages réussi (run 53028963202).
- [x] Test navigateur du site réellement publié réussi (run 53029023420).

**Statut final : département 23 validé, fusionné, déployé et vérifié sur le site publié.**
