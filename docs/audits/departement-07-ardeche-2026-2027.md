# Département 07 — Ardèche : audit du vivier de 20 clubs 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**  
**PR initiale :** https://github.com/daiakdidid/football-career/pull/84 — fusionnée dans `main`.  
**Finalisation du rattachement et du contrôle :** PR #131, fusionnée dans `main` (commit `af25c4a3fa2d4ad95ad6751ec0d84702c06dcada`).  
**Périmètre :** 20 clubs principaux audités, plus US Bas Vivarais comme 21e option locale supplémentaire, soit 21 possibilités dans 21 communes.

## Finalisation technique

Les 21 lieux portent désormais explicitement `departmentNumber: "07"`. Le test navigateur filtre strictement sur le département, contrôle les 20 clubs principaux et US Bas Vivarais comme option supplémentaire, et vérifie les 21 communes, les sources et l'absence de doublons. Une double propriété `departmentNumber` a été supprimée dans la fiche de Saint-Didier-sous-Aubenas.

## Méthode de sélection

Le District Drôme-Ardèche publie un répertoire officiel des clubs par secteur géographique. Il confirme l'implantation de la grande majorité des clubs retenus et permet de distinguer les communes ardéchoises des clubs situés dans la Drôme ou dans les départements voisins. Le FC du Plateau Ardéchois, issu d'une fusion en 2021, n'apparaît pas sous son nom actuel dans cette liste sectorielle : il est donc vérifié séparément par son site officiel et par le répertoire TheFootData, sans lui attribuer à tort une présence dans la liste du District.

Le répertoire du District de TheFootData recense les clubs et leurs communes, avec un contrôle complémentaire de leur activité récente. Les fiches de club de la saison 2026-2027 et les sites officiels des clubs sont utilisés pour vérifier les équipes effectivement recensées, les limites d'âge utiles et les parcours possibles.

La sélection retient 20 clubs autonomes ou associations de club clairement identifiées. Les ententes et fusions sont conservées sous leur nom réel lorsqu'elles constituent une structure footballistique active. Les catégories non documentées ne sont pas inventées ; elles ne bloquent pas arbitrairement l'accès au vivier, mais les limites d'âge explicitement vérifiées restent applicables.

## Les 20 clubs retenus

| # | Nom affiché dans le jeu | Commune de référence | Repère d'activité 2026-2027 | Source de vérification |
|---:|---|---|---|---|
| 1 | Entente Sarras Sports Saint-Vallier | Sarras | U13 D4/D6, U15 D2, U17 D2 | [SportCorico](https://www.sportcorico.com/clubs/ent-sarras-sports-st-vallier) |
| 2 | AV.S Sud Ardèche Football | Aubenas | U13 D1/D3/D4, U15 D1/D2, U17 D1/D2, U18 R2 | [SportCorico](https://www.sportcorico.com/clubs/av-s-sud-ardeche-football) |
| 3 | O. Centre Ardèche | Veyras | U13 D1/D4/D5, U15, U17 et U18 | [SportCorico](https://www.sportcorico.com/clubs/o-centre-ardeche) |
| 4 | FC Cheylarois | Le Cheylard | U15 garçons et U16-U18 féminines ; pas d'U13 identifié | [Mon Petit Club](https://monpetitclub.fr/clubs/fc-cheylarois-2216/) |
| 5 | USPHC | Lalevade-d'Ardèche | U15, U17, U18, U20 et seniors ; pas d'U13 identifié | [Mon Petit Club](https://monpetitclub.fr/clubs/usphc-186927/) |
| 6 | US du Val d'Ay | Satillieu | U13 D1/D6, U15 D1/brassage, U17 D2 et U18 | [SportCorico](https://www.sportcorico.com/clubs/u-s-du-val-d-ay) |
| 7 | Racing Club Malvinois | Mauves | U13 D1/D3 et seniors D3/D4 | [SportCorico](https://www.sportcorico.com/clubs/rc-malvinois-mauves) |
| 8 | AS Vallée du Doux | Lamastre | Reprise des entraînements U11/U13 annoncée pour 2026-2027 | [Site du club](https://www.asvd.fr/saison-2026-2027/actualites-du-club/reprise-des-entrainements-u11-et-u13-1268891) |
| 9 | ES Boulieu les Annonay | Boulieu-lès-Annonay | U13 D2/D6, U15 brassage, U17 D2 et U18 | [SportCorico](https://www.sportcorico.com/clubs/es-boulieu-les-annonay) |
| 10 | FC Eyrieux Embroye | Charmes-sur-Rhône | U13 D2/D3/D5, U15 D2, U17 D1, U20 D1 | [SportCorico](https://www.sportcorico.com/clubs/fc-eyrieux-embroye) |
| 11 | US Davézieux Vidalon | Davézieux | U13 D1 à D4, U15 régional/District, U16-U18 | [SportCorico](https://www.sportcorico.com/clubs/us-davezieux-vidalon) |
| 12 | US Rochemaure | Rochemaure | U13 D4 et U15 brassage ; ententes jeunes selon les catégories | [SportCorico](https://www.sportcorico.com/clubs/us-rochemaure) |
| 13 | Sporting Club Bourguésan | Bourg-Saint-Andéol | Filière jeunes U7-U18 ; équipes U13, U15 et U17 | [Site du club](https://scb07.footeo.com/) |
| 14 | FC des Jeunes de Vinezac | Vinezac | U13 D5, saison 2026-2027 | [SportCorico](https://www.sportcorico.com/clubs/f-c-des-jeunes-de-vinezac/jeunes-de-vinezac) |
| 15 | FC Muzolais | Saint-Jean-de-Muzols | U13 D2/D6, U15 D2, U17 D1/brassage, U20 D1 | [SportCorico](https://www.sportcorico.com/clubs/fc-muzolais) |
| 16 | FC Rhône Vallées | La Voulte-sur-Rhône | U13 D2/D4, U15 D2, U17 D2, U20 R1 | [SportCorico](https://www.sportcorico.com/clubs/f-c-rhone-vallees) |
| 17 | FC du Plateau Ardéchois | Étables | U13 D3, U15/U17 brassage et U18 ; club issu d'une fusion en 2021 | [Site officiel du club](https://www.footfcpa07.com/) |
| 18 | AS Berg Helvie | Villeneuve-de-Berg | U13 D2/D3/D6, U15/U17 brassage et U18 | [SportCorico](https://www.sportcorico.com/clubs/a-s-berg-helvie) |
| 19 | AS Cornas | Cornas | U13 D2/D3/D6, U15 D2/brassage, U17 D2/brassage et U18 | [SportCorico](https://www.sportcorico.com/clubs/as-cornas) |
| 20 | FC Annonay | Annonay | U13 D2/D4, U15 D2/D5, U17 D1, U19/U20 ; affiliation FFF 504343 | [TheFootData](https://thefootdata.com/clubs/fc-annonay?saison=2026) |
| 21 | US Bas Vivarais | Saint-Didier-sous-Aubenas | U15, U17 et U18 féminines ; école jeunes partagée selon catégories | [SportCorico](https://www.sportcorico.com/clubs/union-sportive-bas-vivarais) |

## Références institutionnelles et géographiques

1. **District Drôme-Ardèche de Football — Les clubs par secteurs**  
   https://drome-ardeche.fff.fr/les-clubs-par-secteurs/  
   Référence institutionnelle pour les clubs et leur rattachement aux secteurs du District. La page distingue notamment les secteurs nord, centre et sud de l'Ardèche. Le FC du Plateau Ardéchois est aussi contrôlé par son site officiel, qui documente sa fusion, son affiliation et ses terrains.

2. **TheFootData — District Drôme-Ardèche, répertoire des clubs et communes**  
   https://thefootdata.com/en/districts/drome-ardeche  
   Répertoire secondaire pour contrôler l'existence des clubs, leur commune et leur présence récente dans le District. Les clubs de la Drôme (26), de l'Ardèche (07) et des départements voisins ne sont pas confondus.

3. **District Drôme-Ardèche — Guide des compétitions 2026-2027**  
   https://drome-ardeche.fff.fr/wp-content/uploads/sites/103/bsk-pdf-manager/8936ed9a6b0e54660b5ea6685b7ef44f.pdf  
   Référence institutionnelle pour l'organisation des compétitions jeunes, notamment les niveaux U13 D1 à D6 et les dates du Festival Pitch U13.

## Répartition et règles de réalisme

- Les 20 clubs forment le vivier principal audité du département 07.
- Le niveau des clubs est hétérogène : certains disposent d'équipes régionales et de plusieurs catégories jeunes ; d'autres ont un parcours plus local ou des catégories jeunes plus limitées.
- FC Cheylarois et USPHC n'ont pas d'équipe U13 identifiée dans les sources consultées ; leur accès doit rester cohérent avec leurs catégories vérifiées, sans leur inventer une école de football U7-U13.
- Les catégories documentaires ne constituent pas une barrière automatique. Les limites d'âge explicitement vérifiées et les règles générales de réalisme du jeu continuent de s'appliquer.
- Les 20 communes de référence portent le département « 07 » et figurent dans le répertoire des villes sélectionnables.
- US Bas Vivarais est désormais inclus comme 21e option supplémentaire : son activité féminine U15/U17/U18 est documentée séparément et ses limites d'âge sont vérifiées.

## Contrôles à effectuer avant validation

- [x] 20 clubs principaux distincts retenus ; US Bas Vivarais est contrôlé séparément comme 21e option supplémentaire.
- [x] Les clubs sont situés dans le département 07, sans intégrer les clubs drômois du District.
- [x] Chaque club possède une commune de référence et une source de localisation.
- [x] Les 20 communes figurent dans le répertoire des villes sélectionnables.
- [x] Les fiches distinguent les catégories vérifiées des catégories non documentées.
- [x] Test navigateur sur la branche de travail réussi après intégration de l'option supplémentaire (PR #131, Actions run 53023017062).
- [x] Test navigateur sur `main` réussi (Actions run 53023162772).
- [x] Pull request revue et fusionnée dans `main`.
- [x] Déploiement GitHub Pages réussi (Actions run 53023162748).
- [x] Test navigateur du site publié réussi (Actions run 53023207646).

**Statut final : validé.**
