# Département 01 — Ain : audit des catégories jeunes 2026-2027

**État : audit en cours — non validé pour publication.**  
**Périmètre :** les 20 clubs actuellement référencés dans `game-data.js` pour le département 01.

## Règles de preuve

Les sources doivent être interprétées selon ce qu'elles démontrent réellement :

1. Le document du District « Clubs – Catégories – Responsables et coordonnées » établit qu'un responsable de catégorie est référencé par le District. Il constitue une preuve d'organisation/encadrement déclaré, mais **ne prouve pas à lui seul l'engagement d'une équipe en compétition, l'ouverture des inscriptions ou l'accueil garanti de chaque âge**.
2. Les listes de niveaux et calendriers officiels prouvent l'engagement d'une équipe dans la catégorie et la saison indiquées. Une preuve U13 ne permet jamais d'étendre automatiquement l'accueil de U6 à U20.
3. Une catégorie non retrouvée dans une source ne doit pas être interprétée comme inexistante : elle reste « non documentée dans les pièces examinées » jusqu'à vérification complémentaire.
4. Les couleurs du tableau des responsables ne sont pas un statut sportif : la légende indique que le bleu signifie « mises à jour faites ». Les lignes jaunes signalent des informations incomplètes dans certains cas.

## Source officielle principale — responsables de catégories

District de l'Ain, « Clubs – Catégories – Responsables et coordonnées », saison 2026-2027, PDF publié en décembre 2026 :  
https://ain.fff.fr/wp-content/uploads/sites/7/2026/12/Coordonnees-educateurs-2026-2027.pdf

La source recense les catégories U7, U9, U11 et U13 et leurs responsables. La synthèse ci-dessous décrit uniquement les catégories pour lesquelles un responsable est explicitement listé.

| Club du jeu | Libellé officiel retrouvé | Catégories avec responsable listé |
|---|---|---|
| Ain Sud | AIN SUD | U7, U9, U11, U13 |
| Ambérieu FC | AMBERIEU FC | U7, U9, U11, U13 |
| AS Misérieux Trévoux | MISERIEUX TREVOUX | U7, U9, U11, U13 |
| AS Montréal-la-Cluse | MONTREAL | U7, U9, U11, U13 |
| CS Belley | BELLEY CS | U7, U9, U11, U13 |
| Bourg Sud | BOURG SUD | U7, U9, U11, U13 |
| CS Viriat | VIRIAT | U7, U9, U11, U13 |
| Dombes Bresse FC | DOMBES BRESSE | U7, U9, U11, U13 |
| Entente Sportive Revermontoise | ST MARTIN DU MONT | U7, U9, U11, U13 |
| Entente Val de Saône | THOISSEY | U7, U9, U11, U13 |
| ESB Marboz | MARBOZ | U7, U9, U11, U13 |
| Essor Bresse Saône | ESSOR BRESSE SAONE | U9, U11, U13 F, U13 — aucune ligne U7 dans le document |
| FC Plaine Tonique | PLAINE TONIQUE | U7, U9, U11, U13 |
| FC Saint-Maurice-de-Gourdans | ST MAURICE DE GOURDANS | U7, U9, U11, U13 |
| FC Veyle Saône | VEYLE SAONE | U7, U9, U11, U13 |
| Football Bourg-en-Bresse Péronnas 01 | BOURG EN BRESSE PERONNAS 01 | U7, U9, U11, U13 |
| Oyonnax Plastics Vallée FC | PLASTICS VALLEE | U7, U9, U11, U13 |
| US Replonges | REPLO​NGES | U7, U9, U11, U13 |
| Valserhône Foot | VALSERHONE | U7, U9, U11, U13 |
| AS Attignat | ATTIGNAT | U7, U9, U11, U13 |

**Interprétation correcte :** ce PDF recense les responsables et leurs coordonnées, pas les effectifs, les places disponibles ni une garantie d'inscription. Le code du jeu utilise ces groupes comme preuve qu'un interlocuteur de catégorie est déclaré par le District ; l'écran ne doit pas présenter cette preuve comme une confirmation de place ou d'inscription individuelle.

Le District précise que les lignes bleues correspondent à des coordonnées mises à jour. Une ligne blanche n'est pas une preuve d'absence de catégorie. La ligne U7 d'Essor Bresse Saône n'apparaît pas dans ce document ; le jeu ne propose donc pas ce club à l'âge U6/U7 sur la seule base de ce fichier.
## Preuves d'engagement en compétition

### U13 — preuve officielle identifiée

District de l'Ain, « Proposition de Niveaux U13 – saison 2026-2027 » :  
https://ain.fff.fr/wp-content/uploads/sites/7/2026/08/Proposition-de-Niveaux-U13-saison-26-27.pdf

Cette pièce permet de conserver le niveau U13 explicitement inscrit pour chaque club qui y figure. Elle ne justifie pas les champs actuels `minAge: 6` et `maxAge: 18`.

### U11 — pièce officielle identifiée, rapprochement à terminer

District de l'Ain, « Proposition de Niveaux U11 – 1ère phase – saison 2026-2027 » :  
https://ain.fff.fr/wp-content/uploads/sites/7/2026/06/Proposition-de-Niveaux-U11-26-27.pdf

La publication est intitulée « proposition de niveaux » et demande aux clubs de confirmer leurs engagements via Footclubs. Pour chaque club, il faut recouper cette proposition avec les calendriers/rencontres de la saison avant de la considérer comme preuve d'engagement effectif.

### U15, U17 et U20 — preuves partielles d'engagement

Les bulletins de la Commission Sportive Jeunes apportent des preuves de rencontres réellement programmées ou modifiées pendant la saison 2026-2027. Le tableau ci-dessous reprend uniquement les catégories inscrites dans les données du jeu et couvertes par les pièces identifiées :

| Club | Catégories de compétition documentées | Source du bulletin |
|---|---|---|
| CS Belley | U15, U17 | 27 octobre 2026 |
| Bourg Sud | U17 | 15 décembre 2026 |
| CS Viriat | U20 | 27 octobre 2026 |
| Dombes Bresse FC | U17, U20 | 27 octobre 2026 |
| Entente Val de Saône (Thoissey) | U17 | 3 novembre 2026 |
| ESB Marboz | U17 | 3 novembre 2026 |
| FC Veyle Saône | U17, U20 | 27 octobre 2026 |
| Oyonnax Plastics Vallée FC | U17 | 15 décembre 2026 |
| Valserhône Foot | U15 | Ain Sud, Belley CS, Bourg Sud, ESB Marboz, Essor Bresse Saône, Oyonnax PVFC, Veyle Saône FC, Valserhône Foot | Poules U15 publiées le 29 octobre 2026 ; Valserhône confirmé dans le bulletin du 17 novembre |
| U17 | Ain Sud, Belley CS, Bourg Sud, CS Viriat, Dombes Bresse FC, Essor Bresse Saône, Veyle Saône FC | Poules et rencontres U17 mentionnées dans le bulletin du 29 octobre 2026 |
| U17 | ESB Marboz, Entente Val de Saône (Thoissey) | Engagements/rencontres mentionnés dans le bulletin du 3 novembre 2026 |
| U17 | Oyonnax PVFC, Valserhône Foot | Modifications de rencontres U17 mentionnées dans les bulletins du 15 décembre et du 29 octobre 2026 |
| U20 | Ambérieu FC, AS Montréal-la-Cluse, Dombes Bresse FC, Valserhône Foot, AS Attignat | Poule U20 D1 mentionnée dans les bulletins officiels des 8 et 29 octobre 2026 |
| U20 | CS Viriat | Accord de modification d'horaire d'une rencontre de poule A mentionné le 17 novembre 2026 |

Sources officielles :
- Bulletin officiel n°13 du 8 octobre 2026, classement U20 D1 : https://ain.fff.fr/wp-content/uploads/sites/7/bsk-pdf-manager/b45ade2f07b2873ac3f00c12216c9d53.pdf
- Bulletin officiel du 29 octobre 2026, réunions et poules jeunes : https://ain.fff.fr/wp-content/uploads/sites/7/bsk-pdf-manager/f3fae32beee9e4985723e85b7c63121e.pdf
- Bulletin officiel du 5 novembre 2026, réunion du 3 novembre : https://ain.fff.fr/wp-content/uploads/sites/7/bsk-pdf-manager/76ab26716e6b785e71c017b27fa31986.pdf
- Bulletin officiel du 19 novembre 2026, réunion du 17 novembre : https://ain.fff.fr/wp-content/uploads/sites/7/bsk-pdf-manager/c79563af931f7302469b5477cb644026.pdf
- Bulletin officiel du 17 décembre 2026, réunion du 15 décembre : https://ain.fff.fr/wp-content/uploads/sites/7/bsk-pdf-manager/fe6adaf774f860e76ef042d08000fea4.pdf

Le règlement officiel 2026-2027 distingue les catégories et âges admissibles : U15 pour U14/U15, U17 pour U16/U17 et U20 pour U18/U19/U20. Le code applique ces correspondances sans étendre une équipe U15 à U16, ni une équipe U17 à U18.

Ces pièces sont des preuves de calendrier ou de traitement de rencontres pour les équipes explicitement citées. Elles ne constituent pas une liste exhaustive de tous les clubs engagés du District. Les clubs non présents restent non documentés pour ces catégories, pas réputés dépourvus de section.

## Référentiel officiel des âges — saison 2026-2027

L'article 66 des Règlements Généraux de la FFF fixe les catégories par année de naissance, et non par l'âge civil isolé. Pour la saison 2026-2027 :

| Catégorie | Année(s) de naissance |
|---|---:|
| U6 | 2021 et 2022 dès 5 ans |
| U7 | 2020 |
| U8 | 2019 |
| U9 | 2018 |
| U10 | 2017 |
| U11 | 2016 |
| U12 | 2015 |
| U13 | 2014 |
| U14 | 2013 |
| U15 | 2012 |
| U16 | 2011 |
| U17 | 2010 |
| U18 | 2009 |
| U19 | 2008 |
| U20 | 2007 (catégorie d'âge ; les règlements du championnat U20 autorisent aussi les joueurs U18 et U19) |

Source primaire : Règlements Généraux de la FFF, saison 2026-2027, article 66, page 34 : https://media.fff.fr/uploads/documents/reglements-generaux-de-la-fff-saison-2026-2027.pdf\n\n**Précision U20 :** l'article 66 classe les joueurs nés en 2007 en U20. Le règlement du championnat U20 du District autorise également les joueurs U18 et U19 à participer à cette compétition. Cela ne transforme pas leur catégorie d'âge individuelle en U20 ; cela signifie qu'ils sont éligibles à une équipe U20.

La FFF précise que le football des enfants se pratique en groupes U6/U7, U8/U9, U10/U11 et U12/U13, et que la licence est possible dès 5 ans. Source : https://www.fff.fr/8-les-footballs/70-le-foot-pour-les-enfants.html

**Conséquence pour la simulation :** il faut dériver la catégorie depuis l'année de naissance et la saison simulée. Il ne faut pas assimiler mécaniquement l'âge affiché dans l'interface à une catégorie, ni considérer U7/U9/U11/U13 comme une preuve d'accueil individuel de tous les âges correspondants sans vérifier le fonctionnement réel de chaque club.
## Traduction des preuves dans les données du jeu

Les 20 fiches Ain portent désormais trois types d'information distincts :
- `youthContactGroups` : catégories U7/U9/U11/U13 pour lesquelles le document du District nomme un responsable. Dans le modèle, un responsable U7 documente le groupe de pratique U6-U7, U9 documente U8-U9, U11 documente U10-U11 et U13 documente U12-U13. Il s'agit d'une preuve de contact/organisation, **pas d'une garantie d'inscription ni d'une preuve de compétition**.
- `proposedCompetitionEvidence` : la proposition U13 2026-2027, conservée comme proposition et non présentée comme engagement définitif.
- `competitionEvidence` : uniquement les catégories adolescentes pour lesquelles un bulletin officiel permet de retrouver une rencontre ou un engagement pendant la saison 2026-2027.

Pour les clubs avec une preuve de championnat U15, l'éligibilité est étendue aux catégories d'âge U14 et U15 ; U17 étend à U16 et U17 ; U20 étend à U18, U19 et U20 conformément au règlement de la compétition.

## Correction technique engagée

Une fonction commune `isClubEligibleAtAge` est ajoutée et utilisée dans le premier choix de club, les contacts de recrutement, les changements de club, les clubs étrangers et les propositions de clubs voisins. Pour les fiches disposant de preuves structurées, la catégorie est calculée selon la règle de la saison française (âge affiché + 1 pour la catégorie au démarrage 2026-2027), puis comparée aux catégories documentées. Les fiches historiques sans ces champs conservent provisoirement leur comportement antérieur afin de ne pas modifier sans audit les autres départements.

Un test navigateur couvre les catégories U6 à U20, les extensions U15/U17/U20, les fiches historiques sans preuve structurée et le cas d'Essor Bresse Saône sans responsable U7.
## Défauts techniques connus dans le jeu

Dans `app.js`, la fonction `isEligibleAtAge` se fonde actuellement sur `minAge` et `maxAge`, avec une exception U6 pour les enfants de 5 ans. Les fiches Ain ont toutes `minAge: 6` et `maxAge: 18`, alors que la source de compétition actuellement attachée est U13.

Cela crée une extrapolation non démontrée : une seule preuve U13 rend le club sélectionnable à tous les âges de 6 à 18 ans.

Les contrôles d'âge existent également dans les parcours de recrutement et de changement de club. Une correction doit donc être conçue à l'échelle des différents parcours, et non uniquement dans le premier choix du joueur.

## Conditions obligatoires avant validation

- [ ] Confirmer l'identité fédérale et la commune des 20 clubs.
- [ ] Rapprocher les 20 clubs des calendriers/engagements U7-U9-U11-U13 ; distinguer responsables déclarés et équipes réellement engagées.
- [ ] Rapprocher les 20 clubs des engagements U14/U15/U16/U17/U18/U19/U20 lorsqu'ils existent.
- [ ] Définir les règles de correspondance entre âge civil du joueur, année de naissance et catégorie de la saison.
- [ ] Remplacer les plages d'âge génériques par des catégories et preuves explicites.
- [ ] Appliquer les règles d'éligibilité dans le premier choix, les transferts, les recrutements et les clubs voisins.
- [ ] Ajouter des tests automatisés couvrant les âges 5 à 20, les cas limites de saison et les catégories non documentées.
- [ ] Exécuter les tests automatisés et les tests navigateur.
- [ ] Vérifier la version publiée en direct après intégration.
- [ ] Ne déclarer le département validé qu'après réussite de tous les contrôles.

**Décision à ce stade : département 01 toujours en cours. Aucun feu vert pour passer au département 02.**
