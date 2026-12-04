## 0.3.0 · 2026-12-04

- Avant chaque push, une fenêtre montre les commits qui vont partir, leurs fichiers et la branche distante, pour pousser ou annuler : pour Commiter et pousser, le bouton Pousser de l’en-tête et Pousser dans l’onglet Branches.

## 0.2.0 · 2026-12-04

- Menu des branches : basculer sur une branche locale ou distante, les filtrer, et créer `feature/CLÉ` à partir d’une clé de ticket, depuis main, master ou prod sans la pousser.
- La clé du ticket de la branche s’affiche dans l’en-tête et le message de commit commence par `feat: [CLÉ] `.
- Générer rédige un message de commit court, sur une ligne, à partir des fichiers cochés, avec Claude, sous la forme `type: [CLÉ] résumé`, le type choisi parmi feat, fix et refactor.
- Récupérer et Tirer (avec rebase) depuis l’en-tête, avec les commits en retard.
- Onglet Branches : mettre à jour une branche sans basculer dessus, basculer, fusionner, rebaser, pousser, renommer et supprimer les branches locales, supprimer les distantes.
- Une nouvelle branche peut aussi partir de la branche actuelle.
- Une fusion ou un rebase en cours affiche une barre pour continuer ou annuler ; une fusion se termine en commitant ses fichiers.
- Plus d’espace sous les boutons de commit et en bas des onglets.
- Onglet Historique : les commits de la branche depuis sa base, ceux non poussés signalés, et l’annulation du dernier.
- Onglet Stashes : appliquer, récupérer ou supprimer chaque stash.
- Onglet Worktrees : les worktrees du dépôt, leurs modifications et leurs agents ; Rapatrier déplace les modifications d’un worktree sur sa branche dans le dossier principal et le supprime.
- Coloration syntaxique dans les diffs, pour les langages et formats courants (JavaScript, TypeScript, Rust, Go, Java, Kotlin, C, C#, PHP, Python, Ruby, shell, SQL, CSS, SCSS, LESS, HTML, XML, JSON, YAML, TOML, Markdown).
- Ouvrir le fichier du diff dans l’éditeur de Squadron.
- Le bouton Commit affiche les fichiers modifiés et les commits à pousser du projet ; les conflits s’affichent dans l’Overview.

## 0.1.0 · 2026-12-04

- Première version : les fichiers modifiés du dossier de l’agent, leur diff unifié ou côte à côte, cocher les fichiers à commiter, écrire le message, commiter, modifier le dernier commit, pousser et annuler des modifications.
