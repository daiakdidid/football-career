# Portage de Mathis1 vers Zéro à Pro — audit de référence

## Décision de projet

Le travail sur les départements est suspendu pendant ce chantier. La simulation ChatGPT « Mathis1 » est la référence fonctionnelle et de réalisme pour le moteur de carrière de Zéro à Pro.

Ce document distingue les règles de référence, les éléments déjà présents dans le jeu et les contrôles à compléter. Il ne prétend pas que le portage est terminé.

## Référence fonctionnelle Mathis1

- Carrière difficile et progression lente ; aucune carrière professionnelle garantie.
- Départ possible dès 5 ans, avec environnement, clubs et catégories cohérents avec l'âge.
- Exactement deux décisions importantes par saison, chacune proposant exactement quatre choix distincts.
- Les décisions ont des conséquences persistantes sur les attributs, la progression, le temps de jeu, la confiance, la fatigue et les opportunités.
- Le joueur garde toujours le choix de son club. Une observation, une invitation, un essai ou une offre ne déclenche jamais un transfert automatique.
- Séparer explicitement : observation, intérêt/suivi, invitation à un essai, résultat de l'essai, proposition d'intégration/contrat, refus, signature.
- Les statistiques, le niveau de compétition, les notes par poste, le temps de jeu, la régularité, la progression et le contexte géographique déterminent les possibilités de recrutement.
- Les concurrents évoluent indépendamment : progression, stagnation, blessures, changements de club, essais et éventuelle sortie du football.
- Les clubs, compétitions et stades doivent être réels et cohérents ; les stades réels sont affichés à partir de 16 ans uniquement lorsque l'association est vérifiée.
- Une bonne saison ne garantit ni détection, ni essai, ni offre, ni contrat professionnel.

## État constaté dans main au début du portage

Version de l'application : 0.9.1.

Éléments déjà présents dans `app.js` :
- `decisionTemplates` et `getSeasonDecisionSet` construisent deux décisions saisonnières et limitent les choix affichés à quatre.
- `simulateSeasonScreen` exige deux décisions avant de simuler une saison.
- Les choix alimentent des effets persistants et des gains de compétences, avec progression dépendante de l'âge, du potentiel, du poste et de l'environnement du club.
- Les performances et attributs influencent la sélection, les titularisations et le rapport de détection.
- `evaluateScoutingProfile`, `getRecruitmentPerformanceIndex` et `scoreRecruitmentCandidate` relient les évaluations, les statistiques et les caractéristiques du club.
- `recordRecruitmentHistory` conserve un historique des événements de recrutement.
- `simulateCareerRivals` fait évoluer cinq concurrents avec un potentiel individuel, une progression dépendante de l’âge et de la forme, une stagnation possible au plafond, un déclin avec l’âge et un risque de blessure distinct.
- Les sauvegardes existantes sont migrées par `ensureCareerShape`.

## Points à auditer et renforcer avant fusion

1. Vérifier automatiquement, sur plusieurs âges, postes et situations, qu'il existe toujours exactement deux décisions et quatre choix distincts par décision.
2. Garantir qu'aucune décision de saison ne provoque un changement de club automatique.
3. Vérifier les transitions et l'historique de chaque étape du recrutement ; un contact ne doit jamais être interprété comme une offre, et un essai ne doit jamais être interprété comme une signature.
4. Vérifier que les statistiques par poste, la régularité, les titularisations, le niveau du championnat et les attributs pertinents ont un effet mesurable sur le recrutement.
5. Vérifier que plusieurs saisons sans contact ni offre restent possibles.
6. Tester l'indépendance des concurrents sur plusieurs saisons et leur capacité à dépasser le joueur, stagner ou quitter le football.
7. Tester les sauvegardes anciennes et la conservation des historiques, attributs, clubs et saisons.
8. Comparer les rythmes de progression à la trajectoire de Mathis1 : pas de hausse artificielle des notes ni de raccourci vers un centre ou un contrat.
9. Vérifier l'âge, la géographie et le niveau des clubs proposés ; ne jamais confondre présence dans les données et disponibilité réelle dans une catégorie d'âge.
10. Vérifier les stades et les photos uniquement à partir de 16 ans, sans attribuer une image générique au mauvais stade.

## Ordre de travail

- Étape A : ajouter des tests de contrat Mathis1 au workflow Chromium.
- Étape B : exécuter et corriger les écarts du moteur saisonnier.
- Étape C : auditer et corriger les états de recrutement et les choix de club.
- Étape D : auditer les concurrents et la persistance des sauvegardes.
- Étape E : tester les parcours complets, jeunes et seniors, et la non-régression.
- Étape F : fusionner dans main seulement après réussite des tests ; vérifier ensuite le déploiement GitHub Pages et le jeu publié.

## Critère de clôture

Le portage n'est terminé que lorsque le comportement du jeu, et non seulement sa documentation, respecte ces règles et que les tests automatisés le démontrent.
