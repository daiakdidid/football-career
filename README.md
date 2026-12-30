# Zéro à Pro

Application web statique de simulation de carrière footballistique, responsive iPhone.

Tes choix influencent ton destin : tu peux devenir une star, signer professionnel, intégrer un centre de formation ou rester amateur. Bonne chance !

## Version

Version actuelle de l'application : **0.8.0** (voir `APP_VERSION` dans `app.js`).

## Fonctionnalités

- Création du joueur avec âge de départ, poste choisi ou confié au coach, pied fort et deux atouts maximum
- Départ par ville, région, pays ou tirage au sort en France, en Angleterre, dans les cinq grands championnats ou dans le monde
- Clubs locaux proposés au début et possibilité de choisir le club à chaque saison
- Deux décisions déterminantes par saison, avec progression lente, sollicitations rares et possibilité de ne jamais devenir professionnel
- Parcours en centre de formation et contrat professionnel simulés séparément
- Photos de stades recherchées sur Wikimedia Commons à partir de 16 ans, avec attribution et licence lorsqu'une photo est trouvée
- Plusieurs carrières indépendantes sauvegardées avec `localStorage`

Les taux affichés sont des repères indicatifs fournis pour le jeu ; la simulation ne constitue pas une prédiction statistique individuelle.

## Lancement

Ouvrir `index.html` directement ou lancer un serveur local :

```bash
python3 -m http.server 4173
```

## Modifier les villes et les clubs

Les villes, les clubs locaux et les centres de formation sont dans [`game-data.js`](./game-data.js). Modifie ce fichier dans GitHub, puis valide la modification sur la branche `main`. GitHub Actions republiera le jeu ; les nouveaux joueurs verront les changements après le déploiement.

- Chaque entrée de `locations` contient le nom de la ville, sa région, son pays, les clubs locaux et les centres de formation proches.
- Un centre de formation peut préciser son niveau et le nom de son stade pour les photos affichées à partir de 16 ans.
- Les données de stade ne sont affichées que si un nom de stade vérifiable est associé au club.
- Les clubs professionnels et les centres de formation utilisent des noms réels. Les clubs d’amateurs proposés sont aussi nommés comme des clubs existants lorsque les données locales sont disponibles ; ils peuvent être limités selon les divisions et la saison.
- Dix clubs amateurs réels sont disponibles par région française prise en charge et dix clubs amateurs réels sont proposés comme réserve dans chaque pays des cinq grands championnats.
- Le choix de ville contient 100 villes ou communes réelles par pays en France, en Angleterre, en Espagne, en Italie et en Allemagne. Les capitales et grandes agglomérations sont incluses avec des villes et communes plus petites.

Les données de villes de [`city-directory.js`](./city-directory.js) sont extraites de [Countries States Cities Database](https://github.com/dr5hn/countries-states-cities-database), base publiée sous licence Open Database License (ODbL) 1.0. Voir [`CITY-DATA-LICENSE.md`](./CITY-DATA-LICENSE.md) pour l'attribution et la licence.
