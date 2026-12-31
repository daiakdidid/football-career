# Département 02 — Aisne : audit du vivier de 20 clubs 2026-2027

**État : intégré sur la branche d'audit ; non validé tant que les tests, la revue, la fusion et le contrôle du site publié ne sont pas terminés.**  
**Périmètre :** 20 clubs distincts du département de l'Aisne, intégrés dans `game-data.js`, et leurs 20 communes de référence intégrées dans `city-directory.js`.

## Méthode et niveau de preuve

La source principale est le calendrier officiel du District Aisne de Football intitulé « Calendrier U13 brassage phase 2 », saison 2026-2027. Il donne, pour chaque groupe, les équipes convoquées et les lieux de plateau. Les 20 entrées retenues sont :
- 8 clubs distincts du groupe U13 D1 A ;
- 9 clubs distincts du groupe U13 D1 B (10 équipes convoquées, mais Chauny apparaît deux fois) ;
- 3 clubs distincts du groupe U13 D1 C.

Le calendrier établit l'existence d'une équipe portant le libellé indiqué dans une compétition U13 du District pour la phase documentée. Il ne prouve pas, à lui seul, l'adresse du siège, la propriété du terrain, l'existence de toutes les catégories d'âge ni l'engagement senior du club. Les noms affichés et les champs `competitionLabel` reprennent donc les libellés de la compétition sans inventer de rapprochement juridique. Les communes sont les lieux de plateau indiqués par le District et servent de **communes footballistiques de référence** dans le jeu, pas d'adresses administratives garanties.

Le procès-verbal de l'Assemblée générale du District du 29 novembre 2024 est une source institutionnelle complémentaire : il liste les clubs présents et absents et confirme l'activité institutionnelle de plusieurs noms du vivier, mais sa date antérieure interdit de le traiter comme une preuve autonome de leur engagement 2026-2027.

## Les 20 clubs intégrés

| # | Nom dans le jeu | Libellé exact du calendrier U13 | Commune de référence | Groupe |
|---:|---|---|---|---|
| 1 | PTT Laon | PTT LAON | Laon | D1 A |
| 2 | Thiérache du Centre | THIERACHE DU CENTRE | La Capelle | D1 A |
| 3 | Marle | MARLE | Marle | D1 A |
| 4 | Montcornet | MONTCORNET | Montcornet | D1 A |
| 5 | Guignicourt | GUIGNICOURT | Guignicourt | D1 A |
| 6 | Chemin des Dames | CHEMIN DES DAMES | Corbeny | D1 A |
| 7 | Buire Hirson Watigny | BUIRE HIRSON WATIGNY | Buire | D1 A |
| 8 | Athies SS Laon | ATHIES SS LAON | Athies-sous-Laon | D1 A |
| 9 | Bohain | BOHAIN | Bohain-en-Vermandois | D1 B |
| 10 | Olympique Saint-Quentin | O ST QUENTIN | Saint-Quentin | D1 B |
| 11 | Moy Aisne | MOY AISNE | Moy-de-l'Aisne | D1 B |
| 12 | Brissy-Hamégicourt | BRISSY HAMEGICOURT | Brissy-Hamégicourt | D1 B |
| 13 | Arsenal Club | ARSENAL CLUB | Charmes | D1 B |
| 14 | Itancourt | ITANCOURT | Itancourt | D1 B |
| 15 | Ribemont | RIBEMONT | Ribemont | D1 B |
| 16 | 3 Châteaux | 3 CHÂTEAUX | Coucy-le-Château-Auffrique | D1 B |
| 17 | Chauny | CHAUNY | Chauny | D1 B |
| 18 | Vallée Ailette | VALLEE AILETTE | Chavignon | D1 C |
| 19 | Belleu | BELLEU | Belleu | D1 C |
| 20 | BCV | BCV | Braine | D1 C |

## Références officielles

1. **District Aisne de Football — Calendrier U13 brassage phase 2, saison 2026-2027**  
   PDF : https://aisne.fff.fr/wp-content/uploads/sites/83/2026/11/Calendrier-U13-D1-et-D2.pdf  
   - Page 1 : groupe D1 A, huit clubs distincts et leurs lieux de plateau.
   - Page 2 : groupe D1 B, neuf clubs distincts et dix équipes (Chauny est inscrit deux fois).
   - Page 3 : groupe D1 C ; les trois clubs retenus sont Vallée Ailette, Belleu et BCV.
   
   Publication annonçant la reprise de la phase 2 le 7 novembre 2026 :  
   https://aisne.fff.fr/simple/phase-2-u12-u13-brassage/  
   Article publié le 2 novembre 2026 par le District.

2. **District Aisne de Football — Procès-verbal de l'Assemblée générale ordinaire des clubs, 29 novembre 2024**  
   PDF : https://aisne.fff.fr/wp-content/uploads/sites/83/bsk-pdf-manager/0aa7e9aaa0d58d04eb1604eb320a70a2.pdf  
   Pages 1-2 : listes des clubs présents et absents. Source de contrôle institutionnel historique uniquement ; ne pas en déduire une situation sportive inchangée en 2026-2027.

## Règles d'utilisation dans le jeu

- Les 20 clubs constituent le vivier du département 02 ; la présence dans le vivier n'est pas une promesse de place, de détection, de contrat ou de temps de jeu.
- L'engagement U13 documenté ne signifie pas que chaque club accueille automatiquement tous les âges de 5 à 20 ans. Les règles générales d'âge, de niveau, de proximité et de réalisme de carrière continuent de s'appliquer.
- Les catégories jeunes documentées restent informatives et ne bloquent pas arbitrairement l'accès au vivier faute de justificatif pour chaque tranche d'âge.
- Les 20 communes de référence sont présentes dans le répertoire des villes sélectionnables, rattachées à la région administrative Hauts-de-France et au département de l'Aisne.
- Les localisations du calendrier sont des lieux de plateau. Elles ne doivent pas être présentées comme des adresses de siège ou des terrains permanents sans preuve distincte.
- Les transferts et déplacements doivent tenir compte des distances réelles, du niveau sportif, de l'âge et de la progression du joueur.

## Contrôles avant validation

- [ ] 20 clubs exactement, noms uniques.
- [ ] Les 20 libellés sont retrouvés dans les groupes U13 D1 A, B ou C du calendrier officiel 2026-2027.
- [ ] Chaque fiche possède une commune de référence et le lien de la page du calendrier correspondante.
- [ ] Les 20 communes figurent dans le répertoire des villes, rattachées à l'Aisne.
- [ ] Les lieux de plateau ne sont pas présentés comme des adresses administratives garanties.
- [ ] Test navigateur sur la branche de travail réussi.
- [ ] Pull request revue et fusionnée.
- [ ] Déploiement GitHub Pages et test du site publié réussis.

**Statut final : non validé avant la réussite de l'ensemble des contrôles.**
