# Football Career

Application web statique de simulation de carrière footballistique, responsive iPhone.

Tes choix influencent ton destin : tu peux devenir une star, signer professionnel, intégrer un centre de formation ou rester amateur. Bonne chance !

## Fonctionnalités

- Création de joueur
- Départ aléatoire dans plusieurs régions
- Sélection du premier club amateur
- Première saison simulée
- Deux décisions importantes avec conséquences persistantes
- Sélection du club suivant
- Plusieurs carrières indépendantes sauvegardées avec `localStorage`

## Lancement

Ouvrir `index.html` directement ou lancer un serveur local :

```bash
python3 -m http.server 4173
```

## Modifier les villes et les clubs

Les villes et les clubs de départ sont dans [`game-data.js`](./game-data.js). Modifie ce fichier dans GitHub, puis valide la modification sur la branche `main`. GitHub Actions republiera le jeu ; les nouveaux joueurs verront les changements après le déploiement.

- Dans `regions`, chaque ville est une liste `[ville, région, pays]`.
- Dans `clubs`, la clé est le nom de la ville et la liste contient les clubs proposés.
- Le nom de la ville doit correspondre exactement dans les deux sections pour afficher ses clubs.
