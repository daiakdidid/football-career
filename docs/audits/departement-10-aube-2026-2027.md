# Département 10 — Aube : réintégration et audit du vivier 2026-2027

**État : audit en cours — non validé tant que les tests de branche, de fusion et du site publié ne sont pas concluants.**  
**Contexte :** une ancienne PR (#48) avait ajouté un premier vivier de 20 clubs, mais le contrôle de `main` effectué le 31 décembre 2026 a révélé que ces 20 fiches n'étaient plus présentes dans `game-data.js`. Les communes existaient encore dans le répertoire géographique. Cette branche réintègre les fiches et ajoute un test de non-régression.

## Méthode et périmètre

Le vivier contient 20 clubs réels situés dans l'Aube, répartis sur 20 communes de référence. Les clubs sont sélectionnés à partir des compétitions du District Aube 2026-2027 et des documents de la commission des compétitions. Les communes de référence sont recoupées avec le répertoire public des clubs du District Aube.

La commune indiquée est une localisation footballistique de référence pour le jeu ; elle ne prétend pas certifier le siège administratif, l'adresse postale ou le terrain permanent de chaque club. Romilly Champagne FC est exclu du vivier : malgré son rattachement compétitif au District Aube, son implantation et son adresse de club 2026-2027 sont à Saint-Just-Sauvage (Marne, 51). Il est remplacé par l'US Vendeuvre-Dienville, club aubois engagé en seniors D1/D2. Sainte Savine Football est localisé à Verrières ; le FC Saint-Méziéry est localisé à Saint-Mesmin, commune de son siège et de son terrain de référence. Les groupements et ententes sont identifiés comme tels lorsqu'ils constituent le parcours jeune d'un club, sans être comptés comme clubs autonomes supplémentaires.

Les catégories jeunes constituent des informations documentaires et ne bloquent pas arbitrairement l'accès au vivier. Les règles générales d'âge, de niveau, de proximité et de réalisme de carrière continuent de s'appliquer. Une présence dans la base ne garantit ni place disponible, ni détection, ni sélection.

## Les 20 clubs retenus

| # | Nom dans le jeu | Commune de référence | Activité / preuve 2026-2027 |
|---:|---|---|---|
| 1 | ESTAC | Troyes | U13 D1 ; activité professionnelle distincte du vivier amateur |
| 2 | Sainte Savine Football | Verrières | U13 D2 ; adresse de référence club 2026-2027 à Verrières |
| 3 | US Vendeuvre-Dienville | Vendeuvre-sur-Barse | Seniors D1/D2 ; saison 2026-2027, pas de filière jeune actuelle confirmée |
| 4 | FC Nogentais | Nogent-sur-Seine | U13 D1 |
| 5 | Bar-sur-Aube FC | Bar-sur-Aube | U13 D3 ; activité senior |
| 6 | Riviere de Corps FC | La Rivière-de-Corps | U13 D3, poule D ; club distinct engagé en 2026-2027 |
| 7 | Rosières OM | Rosières-près-Troyes | U13 D1/D2/D3 |
| 8 | JS Saint-Julien FC | Saint-Julien-les-Villas | U13 D1/D2 |
| 9 | FC Saint-Méziéry | Saint-Mesmin | U13 D1/D2 ; club issu du rapprochement de plusieurs communes aubois |
| 10 | Étoile de Lusigny | Lusigny-sur-Barse | U13 D1/D3 |
| 11 | AS Pont-Sainte-Marie | Pont-Sainte-Marie | U13 D3 |
| 12 | Ervy FC | Ervy-le-Châtel | U13 D3 |
| 13 | RCS Chapelaine | La Chapelle-Saint-Luc | U13 D3 (libellé RCSC dans le calendrier) |
| 14 | Saint-André Football | Saint-André-les-Vergers | U13 D2 |
| 15 | FC Bréviandes | Bréviandes | U13 D3 |
| 16 | FC Creney | Creney-près-Troyes | Parcours jeunes en entente PSM/Creney, U15 D1 |
| 17 | Torvilliers Athletic Club | Torvilliers | U13 D2 |
| 18 | AS Payns | Payns | U13 D3 |
| 19 | Essor SC du Melda | Saint-Lyé | U13 D2 |
| 20 | FC Traînel | Traînel | U15 à 8 ; activité de club attestée |

## Sources

1. **District Aube de Football — Procès-verbal de la Commission des compétitions n°5, 23 septembre 2026, saison 2026-2027**  
   [PDF officiel](https://district-aube.fff.fr/wp-content/uploads/sites/58/bsk-pdf-manager/3d32760907999b64765d742df8edc56f.pdf)  
   - Pages 1 à 3 : rencontres, décisions et activité des clubs ; le document cite notamment les équipes seniors et jeunes, les forfaits, les réserves et les ententes.
   - Page 5 : composition officielle des poules U13 D1, U13 D2 et U13 D3, ainsi que des poules U15. Cette annexe confirme notamment ESTAC, Sainte-Savine, FC Nogentais, Riviere de Corps FC (U13 D3 poule D), Rosières OM, JS Saint-Julien, FC Saint-Méziéry, Étoile de Lusigny, AS Pont-Sainte-Marie, Ervy FC, RCSC, Saint-André Football, FC Bréviandes, Torvilliers et Essor SC du Melda. Romilly Champagne FC apparaît dans la compétition U13, mais sa commune réelle de rattachement est Saint-Just-Sauvage (Marne), et il est donc exclu du département 10.
   - Les libellés de compétition sont conservés sans assimiler automatiquement une entente à un club autonome. Barrissoyes Champagne, identifié comme une entente/groupement, est remplacé dans le noyau des 20 par Riviere de Corps FC, club distinct inscrit en U13 D3 poule D.

2. **District Aube de Football — Championnats seniors 2026-2027, Départemental 1**  
   [PDF officiel](https://district-aube.fff.fr/wp-content/uploads/sites/58/bsk-pdf-manager/ba16cb2d30da18fe8474ae732e029560.pdf)  
   Confirme les clubs engagés en D1 Aube, notamment Aube UFC, AS Chartreux, ES Nord Aubois, AS Portugais Chartreux, AS Portugais Nogent, Rosières OS, Saint-André Football, JS Saint-Julien, FC Saint-Méziéry et US Vendeuvre-Dienville.

3. **US Vendeuvre-Dienville — fiche de club 2026-2027**  
   [Fiche SportCorico](https://www.sportcorico.com/clubs/u-s-vendeuvre)  
   Confirme l'implantation à Vendeuvre-sur-Barse, l'affiliation au District Aube et les deux équipes seniors engagées en D1 et D2 pour la saison 2026-2027.

4. **FC Saint-Méziéry — fiche de club 2026-2027**  
   [Fiche TheFootData](https://thefootdata.com/clubs/fc-saint-meziery?saison=2026)  
   Confirme l'adresse de référence à Saint-Mesmin (10280), le District Aube et les équipes jeunes/seniors 2026-2027.

5. **Sainte Savine Football — fiche de club 2026-2027**  
   [Fiche SportCorico](https://www.sportcorico.com/clubs/sainte-savine-football)  
   Confirme l'adresse de référence à Verrières (10390) et les équipes U13/seniors 2026-2027.

6. **District Aube de Football — Championnats seniors 2026-2027, Départemental 3, poules A et B**  
   [Poule A](https://district-aube.fff.fr/wp-content/uploads/sites/58/bsk-pdf-manager/2c4fafea00d423f5f142f9dae8e580f8.pdf)  
   [Poule B](https://district-aube.fff.fr/wp-content/uploads/sites/58/bsk-pdf-manager/2c4fafea00d423f5f142f9dae8e580f8.pdf#page=2)  
   Confirme l'activité senior de clubs comme AS Payns, FC Bucey, FC Charmont, AS de Droupt-Saint-Basle, Essor SC du Melda, USCN Nogentaise, Sainte-Savine, FC Saint-Méziéry, Villenauxe, Baroville-Fontaine, Étoile de Lusigny et Riceys Sport.

7. **Riviere de Corps FC — fiche de club 2026-2027**  
   [Fiche SportCorico](https://www.sportcorico.com/clubs/rivieres-de-corps-football-club)  
   Confirme l'existence du club, sa commune de référence (La Rivière-de-Corps), son affiliation au District Aube et son équipe U13 engagée en D3 pour la saison 2026-2027.

8. **District Aube de Football — Répertoire des clubs**  
   [Répertoire secondaire des clubs et communes](https://www.sportcorico.com/clubs-par-region/football/grand-est/aube)  
   Utilisé comme contrôle secondaire des dénominations et communes de référence. Il ne remplace pas les documents officiels du District pour l'activité compétitive.

9. **District Aube de Football — Procès-verbal n°7, 22 octobre 2026**  
   [PDF officiel](https://district-aube.fff.fr/wp-content/uploads/sites/58/bsk-pdf-manager/69d1d226fc9e8a413902cf092d48f849.pdf)  
   Confirme notamment l'activité de clubs en D1, D2, D3, U15 et U15 à 8 pendant la saison, dont FC Traînel, FC Bréviandes, FC Nogentais, Sainte-Savine, US Vendeuvre-Dienville, FC Saint-Méziéry, ESTAC et l'entente PSM/Creney.

10. **District Aube — engagements jeunes 2026-2027**  
   [Publication officielle du 14 août 2026](https://district-aube.fff.fr/simple/engagements-saison-2025-2026/)  
   Confirme l'ouverture des engagements U13, U15, U15 à 8, U17 et U18 pour la saison.

## Règles d'utilisation dans le jeu

- Les 20 clubs constituent le vivier du département 10.
- Les preuves U13/U15/seniors sont conservées comme informations d'activité ; elles ne sont pas utilisées comme limites d'âge automatiques.
- FC Creney reste distinct de l'entente PSM/Creney : seule l'activité du parcours commun est indiquée.
- RCS Chapelaine est rapproché du libellé RCSC figurant dans le calendrier ; ce rapprochement est explicité et ne doit pas créer un club supplémentaire.
- Les 20 communes de référence sont ajoutées au répertoire géographique sous la région Aube. Barrissoyes Champagne, entente/groupement, et Romilly Champagne FC, implanté dans la Marne, ne sont pas comptés parmi les 20 clubs aubois.
- Les transferts doivent tenir compte des distances, du niveau, de l'âge, des performances et des possibilités d'accueil réelles.

## Contrôles à effectuer avant validation

- [x] 20 noms distincts dans la sélection de données.
- [x] 20 communes de référence distinctes.
- [x] Réintégration des 20 fiches dans `game-data.js`.
- [x] Ajout des communes manquantes et correction des implantations de Verrières, Saint-Mesmin et Vendeuvre-sur-Barse.
- [x] Ajout d'un contrôle navigateur dédié aux 20 clubs, à leurs communes et à l'absence de verrouillage arbitraire par preuve de catégorie.
- [x] Vérification complète des rapprochements de noms et des sources de localisation.
- [ ] Test navigateur sur la branche de travail.
- [ ] Revue du diff et fusion dans `main`.
- [ ] Déploiement GitHub Pages.
- [ ] Test navigateur du site réellement publié.

**Statut final : non validé — en attente des contrôles automatisés, de la revue, de la fusion et du test du site publié.**
