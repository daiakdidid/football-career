# Département 05 — Hautes-Alpes : audit du vivier de 20 structures football 2026-2027

**État : validé, fusionné et publié le 31 décembre 2026.**  
**PR initiale :** https://github.com/daiakdidid/football-career/pull/81 — fusionnée dans `main`.  
**Finalisation du rattachement départemental :** PR #127, fusionnée dans `main` (commit `eaf7951318753594dd677500c06a1df133f69ed9`).  
**Périmètre :** 20 structures football réelles des Hautes-Alpes, dont 13 clubs de football à 11 et 7 structures locales, futsal ou loisir clairement typées.

## Finalisation technique

Les 14 lieux qui hébergent les 20 structures portent désormais explicitement `departmentNumber: "05"`. Le test navigateur contrôle exactement 20 références distinctes dans 14 communes, les 14 villes du répertoire, les sources et les typologies. Les 13 clubs à 11 et les 7 structures futsal/loisir/locales restent différenciés : elles ne sont pas présentées comme des clubs de championnat à 11.

## Méthode et limite du vivier

Le District des Alpes couvre les départements 04 et 05. Son répertoire courant permet d'identifier **13 clubs classiques à 11** dans les Hautes-Alpes. Pour respecter l'objectif de 20 références sans inventer des clubs ni présenter un groupement comme un club senior, le vivier est complété par sept associations locales réellement déclarées ou documentées, avec leur format et leurs limites d'âge explicités.

Les sept structures complémentaires ne sont pas assimilées à des clubs de championnat à 11 :
- une académie de futsal à vocation jeune ;
- deux associations de futsal ;
- une association de football loisir adulte ;
- une amicale de pratique du football entre anciens membres ;
- un club amateur local documenté par la commune ;
- un club amateur local disposant d'une affiliation FFF identifiée.

Les niveaux, les possibilités d'accueil et les probabilités de progression restent donc différents. Une association de futsal ou de football loisir ne donne pas accès automatiquement à une compétition senior à 11.

## Les 20 références retenues

| # | Nom affiché dans le jeu | Commune de référence | Type / niveau d'accès |
|---:|---|---|---|
| 1 | AS de Football Tallard | Tallard | Football à 11 — District des Alpes |
| 2 | Académie Futsal 05 | Tallard | Académie futsal jeune — limite documentée à 18 ans |
| 3 | Alliance F. Champsaur Valgaudemar | Chabottes | Football à 11 — District des Alpes |
| 4 | AS Embrunaise | Embrun | Football à 11 — District des Alpes |
| 5 | Chorges Olympique | Chorges | Football à 11 — District des Alpes |
| 6 | L'Avance FC | Chorges | Football à 11 — District des Alpes |
| 7 | FC la Saulce | La Saulce | Football à 11 — District des Alpes |
| 8 | Gap Foot 05 | Gap | Football à 11 — compétition senior et jeunes |
| 9 | Futsal Gap United | Gap | Futsal adulte hors compétition — accès à partir de 18 ans |
| 10 | Association Foot Loisirs Gapençais | Gap | Football loisir adulte — accès à partir de 18 ans |
| 11 | St Crepin Eygliers Sp. | Eygliers | Football à 11 — District des Alpes |
| 12 | L'argentiere Sp. | L'Argentière-la-Bessée | Football à 11 — District des Alpes |
| 13 | La Roche Sports | La Roche-des-Arnauds | Football à 11 — District des Alpes |
| 14 | Laragne Sp. | Laragne-Montéglin | Football à 11 — District des Alpes |
| 15 | Laragne Futsal | Laragne-Montéglin | Association de futsal — catégories d'âge à confirmer |
| 16 | Amicale des Anciens du Laragne Sports | Laragne-Montéglin | Football associatif adulte — accès à partir de 18 ans |
| 17 | O. Briancon Serre Chevalier | Briançon | Football à 11 — District des Alpes |
| 18 | US Veynes Serres Football | Veynes | Football à 11 — District des Alpes |
| 19 | Lazer FC | Lazer | Football amateur local — joueurs de tous âges |
| 20 | Association Sportive de la Faurie | La Faurie | Club amateur local — affiliation FFF 563971 |

## Répartition et règles de réalisme

- **13 clubs à 11** : clubs engagés dans les compétitions du District des Alpes ; ils constituent la filière classique de progression.
- **Académie Futsal 05** : association active, affiliation acceptée par le District en 2023 ; initiation et développement futsal ; âge maximum documenté à 18 ans.
- **Futsal Gap United** : association créée en 2024, équipe d'étudiants adultes pratiquant le futsal hors compétition ; accès minimum vérifié à 18 ans.
- **Association Foot Loisirs Gapençais** : football loisir adulte ; pas de filière jeune confirmée ; accès minimum vérifié à 18 ans.
- **Laragne Futsal** : association active de futsal ; catégories d'âge non confirmées, donc aucune restriction d'âge inventée.
- **Amicale des Anciens du Laragne Sports** : association active dont l'objet est la pratique du football entre membres ; accès adulte, sans filière jeune confirmée.
- **Lazer FC** : équipe locale documentée par le bulletin municipal 2025, composée de joueurs de tous horizons et de tout âge.
- **Association Sportive de la Faurie** : association active consacrée au football, avec affiliation FFF 563971 identifiée.

Les limites d'âge adulte sont enregistrées avec `verifiedMinAge` : les fiches documentaires ordinaires (par exemple `minAge` ou l'absence de preuve d'une catégorie jeune) ne bloquent pas artificiellement un joueur. Seules les limites explicitement vérifiées sont appliquées.

## Structures écartées ou non comptées

- **Groupement Féminin des Alpes** : groupement féminin, pas un club senior autonome ; il n'est pas compté dans les 20 clubs.
- **FC Châteauroux Alpes** : aucune équipe 2026-2027 n'a été retrouvée dans les relevés consultés ; non retenu comme option de carrière active.
- **Sporting Club du Poët SCP** : association indiquée comme dissoute en 2014 ; non retenue.
- **Football Loisir — Le Héron** : section de football loisir composée d'anciens joueurs ; non comptée comme club autonome.
- **FC Savinois** : localisation et activité compétitive actuelle insuffisamment confirmées ; non retenu.

## Références principales

1. **TheFootData — District des Alpes, saison 2026-2027**  
   https://thefootdata.com/en/districts/alpes  
   Répertoire secondaire pour les clubs de compétition à 11, leurs communes et leur présence récente dans le District.

2. **District des Alpes — Championnats jeunes : composition provisoire des groupes, 23 juillet 2026**  
   https://alpes.fff.fr/simple/championnats-jeunes-composition-provisoir-des-groupes/  
   Source institutionnelle pour les compétitions jeunes 2026-2027.

3. **District des Alpes — Bureau / Comité de direction, procès-verbal**  
   https://alpes.fff.fr/wp-content/uploads/sites/62/bsk-pdf-manager/28c316f9ef2c29648b9b116248ded5c8.pdf#page=2  
   Mentionne la demande d'affiliation d'Académie Futsal 05 et son acceptation par le Comité de direction.

4. **Académie Futsal 05 — Annuaire des Entreprises / RNA**  
   https://annuaire-entreprises.data.gouv.fr/entreprise/922637442  
   Confirme l'association active, son siège à Tallard et son objet futsal.

5. **Futsal Gap United — Annuaire des Entreprises**  
   https://annuaire-entreprises.data.gouv.fr/entreprise/987357043  
   Confirme l'association active et son siège à Gap. Son caractère adulte et hors compétition est corroboré par sa présentation publique.

6. **Association Foot Loisirs Gapençais — association et guide sportif de Gap**  
   https://asso-info.fr/association-foot-loisirs-gapencais-aflg  
   https://oms-gap.fr/wp-content/uploads/2025/04/GUIDE-OMS-GAP-2025-Version-numerique.pdf#page=11  
   Références pour l'activité de football loisir à Gap.

7. **Laragne Futsal — fiche associative**  
   https://asso-info.fr/laragne-futsal  
   Confirme l'association, son siège à Laragne-Montéglin et son objet futsal.

8. **Amicale des Anciens du Laragne Sports — Annuaire des Entreprises**  
   https://annuaire-entreprises.data.gouv.fr/entreprise/amicale-des-anciens-du-laragne-sports-843294497  
   Confirme l'association en activité, son siège à Laragne-Montéglin et son objet de pratique du football.

9. **Lazer FC — bulletin municipal 2025**  
   https://www.village-lazer.fr/wp-content/uploads/2025/07/Bulletin-municipal-47-1.pdf#page=21  
   Décrit l'équipe locale et ses joueurs de tous âges.

10. **Association Sportive de la Faurie — site du club et annuaire associatif**  
    https://asfaurie.footeo.com/mentions-legales.html  
    https://www.assos-france.fr/association/association-sportive-de-la-faurie-741c100c  
    Confirme le siège à La Faurie et l'affiliation FFF 563971.

## Contrôles à effectuer avant validation

- [x] 20 références exactement, noms uniques.
- [x] 13 clubs à 11 et 7 structures complémentaires clairement typées.
- [x] Chaque structure possède une commune et une source de localisation.
- [x] Les 14 communes figurent dans le répertoire des villes sélectionnables.
- [x] Les groupements, associations dissoutes et fiches sans activité suffisante ne sont pas présentés comme des clubs seniors.
- [x] Les limites d'âge adultes sont appliquées uniquement lorsqu'elles sont explicitement vérifiées.
- [x] Test navigateur sur la branche de travail réussi après rattachement départemental (PR #127, Actions run 53021970462).
- [x] Test navigateur sur `main` réussi après relance du job Chromium (Actions run 53022127702).
- [x] Pull request revue et fusionnée dans `main`.
- [x] Déploiement GitHub Pages réussi (Actions run 53022127789).
- [x] Test navigateur du site publié réussi (Actions run 53022173451).

**Statut final : validé.**
