# Moteur de carrière réaliste — Zéro à Pro

## Objectif

Faire du réalisme de la trajectoire individuelle le moteur central de Zéro à Pro, sans supprimer les systèmes déjà présents : carrières multiples, villes et clubs, deux décisions par saison, progression des attributs, recrutement, transferts, concurrents, statistiques, défis, moments marquants et documentaire.

Cette spécification décrit les changements à intégrer progressivement au moteur existant. Elle ne prétend pas que toutes les fonctionnalités ci-dessous sont déjà implémentées.

## Principes non négociables

1. **Aucune réussite garantie.** Une carrière peut rester amateur, s'interrompre, reprendre après un échec ou ne jamais déboucher sur un contrat professionnel.
2. **Progression lente et contextualisée.** Les notes évoluent avec l'âge, l'entraînement, le temps de jeu, les performances, le poste, l'environnement et le potentiel individuel.
3. **Les choix ont des conséquences persistantes.** Les effets doivent être enregistrés dans la sauvegarde et influencer les saisons suivantes.
4. **Le joueur garde le choix de son club.** Une proposition ou un essai ne déclenche jamais automatiquement un transfert.
5. **Le monde continue sans le joueur.** Les concurrents et les autres joueurs évoluent, changent de club, progressent, stagnent ou abandonnent indépendamment.
6. **Le réalisme prime sur la gratification.** Pas de promotion artificielle, de recruteur systématique ni de raccourci vers un grand club.

## 1. Création et origine

- Conserver les modes de départ existants (ville, région, pays, tirage au sort).
- Autoriser un âge de départ jeune, selon les données et clubs disponibles.
- Pour un départ aléatoire, tirer le pays puis une ville réelle de ce pays, sans privilégier automatiquement les grandes villes.
- Présenter plusieurs clubs locaux réels et proches, en distinguant les données vérifiées des possibilités historiques ou d'accueil non confirmées.
- Afficher l'âge du joueur et le nom du club à chaque contact, essai ou proposition.
- Conserver le pied fort, le poste et jusqu'à deux atouts maximum.

## 2. Attributs et profil de joueur

- Les atouts sélectionnés doivent produire une différence nette dans les compétences signatures dès la création.
- Les attributs non liés aux atouts doivent rester plus modestes : un joueur spécialisé ne commence pas complet.
- Le pied fort doit influer sur le profil et les performances pertinentes, sans remplacer les compétences techniques.
- Les qualités naturelles (vitesse, explosivité, technique, vision, etc.) doivent être distinctes des compétences acquises.
- Les notes restent contextualisées par âge et catégorie : une note élevée chez les U9 ne signifie pas un niveau senior.
- Les plafonds individuels, la progression décroissante près du potentiel et les effets de l'âge doivent être conservés.

## 3. Progression par saison

Chaque saison conserve **exactement deux décisions importantes**, hors décision de club lorsqu'une offre ou une possibilité concrète est présentée.

Les décisions doivent être générées selon l'âge, le poste, le club, le temps de jeu, les résultats, la forme, les blessures, les relations avec l'encadrement et les opportunités réellement accessibles.

Chaque décision doit :
- proposer quatre choix distincts ;
- appliquer des effets cohérents et persistants ;
- pouvoir améliorer une qualité tout en créant un coût ou un risque ailleurs ;
- ne jamais garantir une offre ou une réussite.

Le bilan de saison doit rester compact et mettre en évidence : matchs, titularisations, buts, passes décisives, note moyenne, évolution des compétences, statut dans l'équipe et conséquences principales.

## 4. Recrutement et détection

Le recrutement doit être calculé à partir d'éléments observables, pas d'un simple tirage arbitraire.

Facteurs à considérer :
- niveau et régularité des performances ;
- statistiques, interprétées selon le poste, l'âge et le niveau de compétition ;
- compétences pertinentes pour le poste et le style de jeu ;
- niveau, réputation et visibilité du championnat ;
- âge, potentiel, temps de jeu et progression récente ;
- distance, réseau de détection et capacité du club à recruter.

États possibles d'un contact :
- observation sans suite ;
- intérêt discret ou suivi ;
- invitation à un essai ;
- essai concluant ou non concluant ;
- proposition d'intégration ou de contrat ;
- refus ou absence de suite.

Un contact ne doit pas devenir automatiquement une offre. Les refus et les périodes sans intérêt sont normaux. L'historique doit enregistrer l'âge, le club, le type de contact, le résultat et une raison courte.

## 5. Clubs, niveaux et mobilité

- Utiliser des clubs réels issus des données du jeu et des niveaux cohérents avec la saison simulée.
- Ne pas proposer un club plus haut placé sans justification sportive, géographique et chronologique.
- Distinguer amateur, semi-professionnel, centre de formation et professionnel.
- Distinguer invitation à un essai, place en formation, contrat amateur, contrat semi-professionnel et premier contrat professionnel.
- À chaque fin de saison, présenter uniquement les options plausibles : rester si le club souhaite conserver le joueur, essai, proposition directe, autre club accessible ou aucune offre.
- Les clubs étrangers peuvent entrer dans la simulation si le niveau, l'âge, la visibilité et les règles de recrutement rendent le contact plausible.
- Le joueur choisit toujours parmi les options effectivement proposées.

## 6. Concurrents et monde vivant

Les concurrents doivent disposer de trajectoires indépendantes : progression, statistiques, blessures, changements de club, essais, contrats, stagnation et sortie du football.

Leur évolution ne doit pas être recalculée en fonction du seul succès du joueur principal. Un concurrent moins avancé à 12 ans peut le dépasser plus tard ; un grand espoir peut ne jamais devenir professionnel.

## 7. Stades et présentation des clubs

À partir de 16 ans, afficher si possible :
- le vrai stade du club ;
- une photo extérieure et une photo intérieure ;
- le nom, la ville, le niveau de compétition et le statut du club ;
- la capacité uniquement si elle est vérifiable.

Les images doivent correspondre au stade réellement associé au club. Si aucune image fiable n'est disponible, afficher une indication d'indisponibilité plutôt qu'une photo générique présentée comme le stade du club. Respecter les licences et attributions des sources d'images.

## 8. Probabilités et professionnalisme

Les probabilités de référence communiquées par l'utilisateur (dont l'estimation indicative de 0,05 % depuis le football amateur et les ordres de grandeur concernant les centres de formation) doivent être présentées comme des repères généraux, variables selon la génération, le pays et la définition du professionnalisme.

Ne pas transformer ces taux en jet de dé individuel ni afficher une précision statistique trompeuse. Les chances de progression doivent émerger du niveau, des performances, de l'âge, du contexte et des opportunités.

Un premier contrat professionnel n'assure ni une carrière durable ni une place en équipe première.

## 9. Compatibilité et sauvegardes

- Étendre la structure de sauvegarde existante sans supprimer les carrières enregistrées.
- Ajouter des valeurs par défaut et une migration défensive pour les nouveaux champs.
- Ne pas réinitialiser les attributs, les historiques de recrutement ou les saisons déjà jouées.
- Préserver les systèmes existants : classements, défis, concurrents, moments marquants et documentaire.
- Toute modification du moteur doit être accompagnée de tests de non-régression sur les anciennes sauvegardes et les parcours jeunes.

## 10. Critères d'acceptation

Une version est considérée conforme lorsque les tests démontrent que :

- deux décisions et quatre choix sont présentés pour chaque saison concernée ;
- les choix modifient effectivement les attributs, la progression ou les opportunités ;
- un joueur peut ne recevoir aucune offre pendant plusieurs saisons ;
- les contacts et essais sont distincts des signatures ;
- un essai peut échouer et un club peut refuser le joueur ;
- aucun transfert n'est effectué sans choix du joueur ;
- les propositions sont cohérentes avec l'âge, les performances, le niveau et la géographie ;
- les statistiques de saison alimentent réellement les évaluations et le recrutement ;
- les concurrents progressent indépendamment ;
- les sauvegardes existantes restent lisibles et jouables ;
- les images de stades ne sont affichées comme authentiques que si leur association est vérifiable.

## Ordre d'intégration recommandé

1. Auditer et tester les fonctions déjà présentes afin d'éviter de dupliquer les mécaniques existantes.
2. Renforcer le calcul de recrutement et les raisons de chaque contact.
3. Relier explicitement statistiques, notes, temps de jeu et intérêt des clubs.
4. Vérifier les trajectoires jeunes et la cohérence des clubs locaux selon l'année.
5. Renforcer l'évolution indépendante des concurrents.
6. Ajouter les tests de migration et de non-régression.
7. Améliorer ensuite la présentation des clubs et des stades.

