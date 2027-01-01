# Audit des bassins de clubs de départ — cinq pays

## Périmètre

Audit statique du code sur la branche `main` après fusion de la PR #197. Ce document décrit les limites constatées dans `game-data.js` et `app.js`. Il ne certifie pas l'existence actuelle de chaque équipe ni la couverture réelle de chaque catégorie.

## Résultat exécutif

Le contrat de la PR #197 prouve qu'une ville représentative de chaque pays renvoie au moins une option à 11 ans. Il ne prouve pas que cette option est locale, adaptée au niveau amateur, ni que les catégories d'âge sont documentées.

### État par pays

| Pays | Structure actuellement visible | Limite principale |
|---|---|---|
| France | Bassins amateurs régionaux dans `gameData.amateurClubs.France.regions`, plus de nombreuses fiches de clubs communaux | Couverture variable selon les régions et les villes ; les bassins de repli ne sont pas tous équivalents à une fiche communale |
| Angleterre | Cinq villes-relais principales dans `locations` (Manchester, Birmingham, Bristol, London, Liverpool) ; dix clubs dans `amateurClubs.Angleterre.all` | Pas de bassins régionaux dans les données amateurs ; une ville sans fiche reprend les clubs de la ville-relais, qui peuvent être des clubs professionnels |
| Espagne | Trois villes-relais (Madrid, Barcelona, Seville) ; dix clubs dans `amateurClubs.Espagne.all` | Pas de bassins autonomes par communauté/province ; les villes sans fiche héritent du relais |
| Italie | Deux villes-relais (Turin, Milan) ; dix clubs dans `amateurClubs.Italie.all` | Pas de bassins régionaux ; le relais Milan couvre des zones très étendues dans la table de correspondance |
| Allemagne | Trois villes-relais (Dortmund, Munich, Frankfurt) ; dix clubs dans `amateurClubs.Allemagne.all` | Pas de bassins par Land ; Dortmund est utilisé comme relais pour de nombreux Länder, ce qui ne suffit pas à établir une proximité crédible |

## Chemin de code à corriger

1. `cityToLocation()` cherche une fiche de ville puis, à défaut, appelle `getCityClubHubName()`.
2. Pour la France, la fonction peut sélectionner un bassin régional via `amateurClubs.France.regions`.
3. Pour les quatre autres pays, l'objet renvoyé reprend `hub.clubs` et `hub.clubDetails`, avec `clubsPrecision: "regional"`.
4. `getAmateurClubPool()` retourne ensuite ces clubs de relais lorsqu'aucun tableau `regions` n'existe.
5. `getStartClubOptions()` peut donc présenter des clubs du hub comme options régionales sans preuve de leur présence dans la région de naissance ni preuve suffisante de leur accueil dans la catégorie d'âge demandée.

Les listes `amateurClubs.<pays>.all` sont des réserves nationales. Elles ne doivent pas être converties en options locales sans localisation et vérification de l'éligibilité. Le code actuel évite de les utiliser directement, mais le repli sur les clubs du hub reste trop permissif.

## Risques fonctionnels

- Une ville secondaire peut recevoir des options de clubs d'une métropole-relais sans que le trajet ou le secteur soit documenté.
- Des clubs professionnels ou très structurés du hub peuvent être proposés comme premier club à un enfant, alors qu'aucune donnée ne confirme leur accessibilité réelle à cet âge dans ce contexte.
- Une option retournée par le test de la PR #197 peut satisfaire le test tout en étant géographiquement trompeuse.
- Les catégories de jeunes et les possibilités de continuité U6/U7 à U19 ne sont pas démontrées par le simple champ `minAge` par défaut.

## Principes de correction

1. Ajouter des bassins documentés par zone sportive pertinente : comté/région en Angleterre, communauté autonome/province en Espagne, région en Italie, Land en Allemagne.
2. Chaque club de bassin doit avoir au minimum un nom vérifié, une ville réelle, un pays et une source d'identification/localisation.
3. Renseigner les catégories d'âge uniquement lorsqu'elles sont établies ; sinon marquer explicitement l'information comme inconnue et ne pas inventer une éligibilité.
4. Séparer clubs amateurs de proximité, clubs de niveau supérieur, académies et centres de formation.
5. Si aucun club admissible n'est connu dans le bassin, afficher une situation sans option vérifiée plutôt que fabriquer une proximité à partir d'un hub lointain.
6. Conserver un marché de recrutement distinct : un joueur performant peut attirer un club éloigné si les performances, le niveau et le besoin de recrutement le justifient. Cette exception ne doit pas servir à remplir artificiellement les options du premier club.

## Tests à ajouter avant toute fusion moteur

- Une ville sans fiche individuelle ne reçoit pas automatiquement les clubs d'un hub d'une autre zone.
- Les options de départ ont une localisation cohérente avec leur précision affichée.
- Les clubs dont l'âge minimum ou les catégories sont inconnus ne sont pas présentés comme une admission garantie.
- Chaque pays possède plusieurs bassins régionaux testés, et non une seule ville représentative.
- Les cinq pays conservent la distinction entre club local, voisin, régional et approche extérieure.
- Le cas d'un joueur performant approché hors région est testé séparément du marché de premier club.

## Conclusion

La PR #197 est un bon test de non-régression minimal, mais elle ne valide pas encore la qualité des bassins internationaux. Le moteur ne doit pas être déclaré prêt pour cinq pays tant que les bassins régionaux et l'éligibilité des clubs de jeunes ne sont pas renseignés et testés de manière crédible.
