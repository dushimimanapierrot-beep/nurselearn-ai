# NurseLearn AI

**Un espace de travail open source et local-first pour les étudiants en soins infirmiers.**

NurseLearn AI aide à organiser ses notes, rédiger des flashcards et réviser par rappel actif et répétition espacée. Le projet est au tout début de son développement (v0.1.0). Il ne revendique pour l'instant aucun nombre d'utilisateurs, de téléchargements ou de contributeurs vérifié.

## Utilisation

Le site fonctionne directement dans un navigateur moderne, sans installation de dépendances, sans compte utilisateur et sans clé API.

```sh
python3 -m http.server 8000
```

Ouvre http://localhost:8000. Ou déploie les fichiers à la racine d'un hébergement de sites statiques.

### Fonctionnalités actuelles

- Tableau de bord avec cours, cartes échues et résultats de révision.
- Ajout, édition et suppression de notes ; import TXT et Markdown.
- Flashcards personnalisées, filtrées par matière.
- Sessions de révision auto-évaluées ; planification adaptative simple (1, 2, 4... jours jusqu'à 60 jours).
- Export et import JSON avec vérification du format de sauvegarde.
- Interface responsive, en français et utilisable au clavier.

Les données sont stockées dans le navigateur. Effacer les données du site peut les supprimer : exporte-les régulièrement. N'entre pas de données de patients ni de cours dont tu n'as pas le droit de partager le contenu.

**Limites actuelles :** il n'y a pas de génération par IA, d'import PDF, de synchronisation multiappareil ni de QCM générés automatiquement. Le nom NurseLearn AI reflète la direction envisagée, et non une fonctionnalité déjà intégrée.

## Développement

Le code est en HTML, CSS et JavaScript natifs, sans dépendance de production. Node.js 20+ permet d'exécuter les tests.

```sh
npm test
```

- `index.html` : structure accessible de l'application
- `style.css` : interface responsive
- `app.js` : interactions et stockage local
- `core.js` : logique pure de révision et de validation
- `tests/core.test.js` : tests unitaires

## Feuille de route

- [ ] Import PDF local et traçabilité par page.
- [ ] QCM et génération assistée de fiches, optionnelle et explicitement signalée.
- [ ] Cas cliniques fictifs relus par des enseignants.
- [ ] Améliorer l'accessibilité et proposer une traduction anglaise.
- [ ] Recueillir des retours d'étudiants volontaires et documenter les indicateurs réels d'adoption.

Le projet est **strictement pédagogique**. Il ne diagnostique pas, ne propose pas de posologie et ne guide pas la prise en charge d'un patient. Les futurs contenus cliniques devront être sourcés, datés et relus par des professionnels qualifiés.

## Contribuer

Les contributions sont bienvenues : corrections, tests, traductions, améliorations pour l'accessibilité et retours pédagogiques. Voir [CONTRIBUTING.md](CONTRIBUTING.md).

## English summary

NurseLearn AI is an early-stage, open-source, local-first study workspace for nursing students. The current release provides note management, user-authored flashcards, spaced practice, progress tracking and JSON backups. No AI integration or PDF extraction is included yet. The aim is accessible multilingual learning, not clinical decision support.

## Licence

MIT — voir [LICENSE](LICENSE).
