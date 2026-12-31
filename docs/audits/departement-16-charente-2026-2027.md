# Département 16 — Charente : audit de 20 clubs autonomes 2026-2027

**État : validé, fusionné, déployé et vérifié sur le site publié le 31 décembre 2026.** La PR #119 a finalisé les trois libellés communaux selon l'INSEE.

## Méthode et périmètre

Le vivier retient **20 clubs autonomes dans 17 communes**. Les groupements de jeunes et ententes ne sont pas comptés comme clubs distincts. Les quatre entrées précédemment présentées comme clubs autonomes alors qu'elles correspondent à des structures collectives (GJ Linars/Nersac/Fléac, GJ LAC 16, GJ M2CR et l'entente Bouëx/EJPP) sont retirées du vivier.

Les 16 clubs autonomes conservés de la première sélection sont attestés dans les compétitions U13 départementales 2026-2027. Leur présence en U13 prouve une activité jeune, mais pas un effectif senior. Quatre clubs supplémentaires sont retenus à partir de la liste officielle des formations fanion en D3 2026-2027 et de leurs fiches individuelles secondaires.

Aucune limite d'âge artificielle n'est ajoutée à partir d'une simple présence en U13. Les catégories décrivent l'activité observée et ne ferment pas l'accès aux autres âges dans le moteur de carrière.

## Vivier retenu

| Club intégré | Commune de référence | Activité 2026-2027 attestée |
|---|---|---|
| AS St Yrieix 16 | Saint-Yrieix-sur-Charente | U13 départemental |
| FC La Roche-Rivières | La Rochefoucauld-en-Angoumois-en-Angoumois | U13 départemental |
| JS Angoulême Basseau | Angoulême | U13 départemental |
| JA Bel-Air | Angoulême | U13 départemental |
| CS Angoulême Leroy | Angoulême | U13 départemental |
| Angoulême Charente FC | Soyaux | U13 départemental |
| AS Soyaux | Soyaux | U13 départemental |
| Jarnac Sports | Jarnac | U13 départemental |
| OFC Ruelle | Ruelle-sur-Touvre | U13 départemental |
| UA Cognac Football | Châteaubernard | U13 départemental |
| ES Mornac | Mornac | U13 départemental |
| AS Aigre | Aigre | U13 départemental |
| Stade Ruffécois | Ruffec | U13 départemental |
| AJ Montmoreau | Montmoreau | U13 départemental |
| AL St-Brice 16 | Saint-Brice | U13 départemental |
| CS Saint-Michel | Saint-Michel | U13 départemental |
| US Abzac | Abzac | Seniors D3 et D4 |
| JS Exideuil-sur-Vienne | Exideuil-sur-Vienne-sur-Vienne | Seniors D3 et D4 |
| US Étagnac | Étagnac | Seniors D3 et Critérium à 7 |
| SC Agris | Agris | Seniors D3 et D4, féminines et jeunes |

**Bilan géographique :** 20 clubs distincts dans 17 communes. Angoulême et Soyaux accueillent plusieurs clubs distincts. Les 17 communes sont enregistrées dans le répertoire des villes, dont les quatre nouvelles entrées Abzac, Agris, Étagnac et Exideuil-sur-Vienne.

## Sources officielles

1. **District de Football de la Charente — bilan U13** (18 juillet 2026) : confirme l'organisation et l'activité des compétitions U13 départementales.  
   https://foot16.fff.fr/simple/bilan-chez-les-jeunes-u13/

2. **District de Football de la Charente — D3, formations fanion** (18 août 2026) : cite explicitement US Abzac, JS Exideuil-sur-Vienne, US Étagnac et SC Agris parmi les formations fanion engagées en D3.  
   https://foot16.fff.fr/simple/page/14/

3. **District de Football de la Charente — publication officielle des poules seniors 2026-2027** (13 août 2026).  
   https://foot16.fff.fr/simple/publication-officielle-des-poules/

4. **Règlement officiel U13 2026-2027**, annexe sur les équipes engagées et l'organisation des niveaux.  
   https://foot16.fff.fr/wp-content/uploads/sites/27/bsk-pdf-manager/d13175a7f3d095ca9d1497c6a5512803.pdf#page=7

## Sources secondaires et contrôle d'implantation

Le répertoire TheFootData du District de la Charente présente 116 clubs, dont 114 engagés cette saison ou la précédente, et associe chaque club à une commune. Il sert à vérifier les noms et implantations ; il est explicitement traité comme source secondaire, non comme source officielle FFF. Les libellés administratifs des communes fusionnées ou renommées sont contrôlés avec le Code officiel géographique de l'INSEE.  
https://thefootdata.com/en/districts/charente

Références administratives officielles INSEE :
- La Rochefoucauld-en-Angoumois (commune nouvelle depuis 2019) : https://www.insee.fr/fr/metadonnees/geographie/commune/16281-la-rochefoucauld-en-angoumois
- Exideuil-sur-Vienne : https://www.insee.fr/fr/metadonnees/geographie/commune/16134-exideuil-sur-vienne
- Étagnac : https://www.insee.fr/fr/metadonnees/geographie/commune/16132-etagnac

Fiches individuelles consultées pour les quatre clubs ajoutés :
- US Abzac : https://thefootdata.com/en/clubs/us-dabzac
- JS Exideuil-sur-Vienne : https://thefootdata.com/en/clubs/jeunesse-sportive-dexideuil
- US Étagnac : https://thefootdata.com/en/clubs/us-etagnac
- SC Agris : https://thefootdata.com/en/clubs/sporting-club-agris

## Contrôles de validation

- [x] 20 noms de clubs distincts et autonomes.
- [x] 17 communes de référence ; aucun groupement/entente compté comme club autonome.
- [x] 16 engagements U13 issus des sources officielles départementales.
- [x] 4 clubs seniors D3 confirmés par la publication du District et recoupés par des fiches individuelles secondaires.
- [x] Sources officielles et secondaires distinguées.
- [x] Aucune limite d'âge inférée de la seule présence en U13.
- [x] Tests navigateur sur la branche réussis (run 53017750886 ; couverture Charente explicitement confirmée dans les logs).
- [x] Relecture finale du diff et validation des contrôles.
- [x] Fusion dans `main` (PR #117, commit `d68f4aa1472d094d45ff33fa7d348cb88e7aac5e`).
- [x] Tests navigateur sur `main` réussis (run 53018010630).
- [x] Déploiement GitHub Pages réussi (run 53018010628).
- [x] Vérification navigateur du site réellement publié réussie après correction communale (run 53018968347).
- [x] Correction des communes officielles La Rochefoucauld-en-Angoumois, Exideuil-sur-Vienne et Étagnac, avec sources INSEE (PR #119, commit `891b12b01b7dd03060bb5a95f03b3ad5360be328`).
- [x] Test navigateur sur `main` après correction (run 53018922313).
- [x] Déploiement GitHub Pages après correction (run 53018922310).

**Statut final : 20 clubs autonomes documentés, intégrés, testés, fusionnés, déployés et vérifiés sur le site publié.**
