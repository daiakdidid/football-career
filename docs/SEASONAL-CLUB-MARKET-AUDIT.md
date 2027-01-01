# Audit du marché des clubs à chaque intersaison

## Référence de conception

Le parcours de Mathis1 reste le contrat de réalisme : continuité possible dans le club actuel, progression lente, opportunités rares et justifiées, aucune signature automatique. Une observation, une invitation à un essai et une offre doivent rester des événements distincts.

## État observé dans le moteur (main après PR #189)

- Le choix du premier club passe par `getStartClubOptions(location, age)`. Il distingue les clubs de la commune, les clubs régionaux et les clubs voisins dont la distance est connue.
- Les propositions de recrutement en cours de carrière sont générées après la saison à partir du temps de jeu, des titularisations, de la note, de la réputation du club visé, de l'âge et de la confiance du staff.
- Les clubs de la commune et `location.nearbyClubs` sont examinés séparément. Les données de proximité transmettent ville, adresse, distance et informations de compétition à la fiche du club.
- Le club actuel est exclu des candidatures extérieures. La possibilité de rester est suivie séparément dans le bilan de fin de saison.
- Les démarches de marché national / international sont distinctes et limitées par l'âge, les performances et la confiance du staff.

## Points de vigilance à auditer avant modification

1. **Continuité** : vérifier que le choix de rester est toujours proposé lorsque le club conserve le joueur, et qu'aucune candidature extérieure ne remplace automatiquement le club actuel.
2. **Localisation** : vérifier que les propositions ordinaires utilisent exclusivement le bassin local/régional et les clubs voisins explicitement référencés ; ne jamais présenter un club régional comme situé dans la commune.
3. **Âge** : vérifier les bornes d'âge et catégories de jeunes, notamment le passage U18/seniors.
4. **Accessibilité sportive** : vérifier que le niveau, le temps de jeu, les performances et le poste conditionnent les sollicitations ; une proximité ou une réputation seule ne suffit pas.
5. **Étapes de recrutement** : observation, invitation, essai, offre, refus et signature doivent rester traçables et ne pas se confondre.
6. **Présentation** : les fiches doivent exposer la ville, la distance uniquement lorsqu'elle est connue, la compétition et la nature exacte de la proposition.
7. **Répétition** : éviter de proposer plusieurs fois la même opportunité sans nouvel élément sportif ou nouvelle saison.

## Plan de validation

- Ajouter des tests de contrat sur la continuité, les distances, l'âge, le niveau et l'absence de transfert automatique.
- Exécuter syntaxe JavaScript, Chromium et contrat Mathis1.
- Corriger toute régression avant fusion.
- Après fusion seulement, vérifier les tests sur main et le déploiement GitHub Pages.

## Limites des données de référence

Les informations documentées de Mathis1 établissent qu'à 11 ans, après 21 matchs, 7 buts et 5 passes décisives, une observation supplémentaire de Cirencester Town FC n'a pas constitué une offre. Les saisons antérieures complètes ne sont pas documentées ici ; elles ne doivent pas être inventées pour calibrer les probabilités.
